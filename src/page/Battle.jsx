import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ethers } from "ethers";

import styles from "../styles";
import { ActionButton, Alert, Card, GameInfo, PlayerInfo } from "../components";
import { useGlobalContext } from "../context";

import {
  attack, attackSound, defense, defenseSound, player01 as player01Icon,
  player02 as player02Icon, saiman, astral, eoaalien, panight,
} from "../assets";

import { playAudio, sparcle } from "../utils/animation.js";
import { useEthersSigner } from "../utils/ethers";
import { uploadGameLogToLighthouse } from "../utils/lighthouse";
import { CONTRACT_ABI, CONTRACT_ADDRESS } from "../constants";


const getCoords = (ref) => {
  if (!ref.current) return { pageX: 0, pageY: 0 };
  const { left, top, width, height } = ref.current.getBoundingClientRect();
  return { pageX: left + width / 2, pageY: top + height / 2.25 };
};

const BACKGROUND_MAP = {
  "bg-saiman": saiman, "bg-astral": astral, "bg-eoaalien": eoaalien, "bg-panight": panight,
};

const Battle = () => {
  const { gameData, setGameData, battleGround, showAlert, setShowAlert, player1Ref, player2Ref } = useGlobalContext();
  const navigate = useNavigate();
  const [player1, setPlayer1] = useState({});
  const [player2, setPlayer2] = useState({});
  const [bgImage, setBgImage] = useState(saiman);
  const signer = useEthersSigner({ chainId: 80001 }); // Specify Polygon Mumbai chainId

  useEffect(() => {
    if (!gameData?.activeBattle) {
      navigate("/");
      return;
    }
    const [p1, p2] = gameData.activeBattle.players;
    setPlayer1(p1);
    setPlayer2(p2);
  }, [gameData, navigate]);

  useEffect(() => {
    const stored = localStorage.getItem("battleground");
    if (battleGround && BACKGROUND_MAP[battleGround]) {
      setBgImage(BACKGROUND_MAP[battleGround]);
    } else if (stored && BACKGROUND_MAP[stored]) {
      setBgImage(BACKGROUND_MAP[stored]);
    } else {
      setBgImage(saiman);
    }
  }, [battleGround]);

  const handleEndGame = async (winner, log) => {
      setShowAlert({ status: true, type: "info", message: "Saving game replay on Lighthouse..." });
      
      const replayData = {
          winner,
          log,
          players: [player1, player2],
          battleName: gameData.activeBattle.name,
          timestamp: new Date().toISOString(),
      };

      try {
          const cid = await uploadGameLogToLighthouse(replayData, signer);
          if (!cid) throw new Error("Failed to upload game log to Lighthouse.");
          
          setShowAlert({ status: true, type: "info", message: "Game log saved! Storing CID on-chain..." });

          const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
          const tx = await contract.store(cid);
          await tx.wait();

          setShowAlert({ status: true, type: "success", message: `Game replay stored on-chain! CID: ${cid.slice(0, 10)}...` });
      } catch (error) {
          console.error("Failed to store game replay on-chain:", error);
          setShowAlert({ status: true, type: "failure", message: `Error storing game replay: ${error.message}` });
      }
  };


  const makeAMove = (choice) => {
    if (!player1 || !player2) return;

    if (choice === 1) { // ATTACK
      if (player1.mana < 3) {
        setShowAlert({ status: true, type: "failure", message: "Not enough Mana to attack!" });
        return;
      }

      playAudio(attackSound);
      sparcle(getCoords(player2Ref));

      const updatedAttacker = { ...player1, mana: player1.mana - 3 };
      const damage = Math.max(0, player1.att - player2.def);
      const updatedDefender = { ...player2, health: Math.max(0, player2.health - damage) };
      const log1 = `${updatedAttacker.name} attacks ${updatedDefender.name} for ${damage} damage!`;

      if (updatedDefender.health <= 0) {
        const finalLog = [...gameData.battleLog, log1, `${updatedAttacker.name} wins!`];
        setGameData((prev) => ({ ...prev, activeBattle: { ...prev.activeBattle, winner: updatedAttacker.name }, battleLog: finalLog }));
        setPlayer1(updatedAttacker);
        setPlayer2(updatedDefender);
        handleEndGame(updatedAttacker.name, finalLog);
        return;
      }

      setPlayer1(updatedAttacker);
      setPlayer2(updatedDefender);
      setShowAlert({ status: true, type: "success", message: log1 });
      setGameData((prev) => ({ ...prev, activeBattle: { ...prev.activeBattle, players: [updatedAttacker, updatedDefender] }, battleLog: [...prev.battleLog, log1] }));

      setTimeout(() => {
        const counterChoice = Math.random() < 0.5 ? 1 : 2;
        if (counterChoice === 1) { // Enemy attacks back
          playAudio(attackSound);
          sparcle(getCoords(player1Ref));
          const enemy = { ...updatedDefender, mana: Math.max(0, updatedDefender.mana - 3) };
          const counterDamage = Math.max(0, enemy.att - updatedAttacker.def);
          const attackedPlayer = { ...updatedAttacker, health: Math.max(0, updatedAttacker.health - counterDamage) };
          const log2 = `${enemy.name} counter-attacks ${attackedPlayer.name} for ${counterDamage} damage!`;
          
          const finalLog = [...gameData.battleLog, log1, log2];
          if (attackedPlayer.health <= 0) {
            setGameData((prev) => ({ ...prev, activeBattle: { ...prev.activeBattle, winner: enemy.name }, battleLog: [...finalLog, `${enemy.name} wins!`] }));
            handleEndGame(enemy.name, [...finalLog, `${enemy.name} wins!`]);
          } else {
            setPlayer1(attackedPlayer);
            setPlayer2(enemy);
            setGameData((prev) => ({ ...prev, activeBattle: { ...prev.activeBattle, players: [attackedPlayer, enemy] }, battleLog: finalLog }));
          }
        } else { // Enemy defends
          playAudio(defenseSound);
          sparcle(getCoords(player2Ref));
          const enemy = { ...updatedDefender, mana: Math.min(10, updatedDefender.mana + 3) };
          const log2 = `${enemy.name} defended and recovered 3 Mana!`;
          setPlayer1(updatedAttacker);
          setPlayer2(enemy);
          setGameData((prev) => ({ ...prev, activeBattle: { ...prev.activeBattle, players: [updatedAttacker, enemy] }, battleLog: [...prev.battleLog, log1, log2] }));
        }
      }, 1000);
    } else if (choice === 2) { // DEFEND
      playAudio(defenseSound);
      sparcle(getCoords(player1Ref));
      const updatedDefender = { ...player1, mana: Math.min(10, player1.mana + 3) };
      const log1 = `${updatedDefender.name} defends and recovers 3 Mana!`;
      setPlayer1(updatedDefender);
      setShowAlert({ status: true, type: "info", message: log1 });

      setTimeout(() => {
        playAudio(attackSound);
        sparcle(getCoords(player1Ref));
        const enemy = { ...player2, mana: Math.max(0, player2.mana - 3) };
        const damage = Math.max(0, enemy.att - updatedDefender.def);
        const attackedPlayer = { ...updatedDefender, health: Math.max(0, updatedDefender.health - damage) };
        const log2 = `${enemy.name} attacks ${attackedPlayer.name} for ${damage} damage!`;
        const finalLog = [...gameData.battleLog, log1, log2];

        if (attackedPlayer.health <= 0) {
          setGameData((prev) => ({ ...prev, activeBattle: { ...prev.activeBattle, winner: enemy.name }, battleLog: [...finalLog, `${enemy.name} wins!`] }));
          handleEndGame(enemy.name, [...finalLog, `${enemy.name} wins!`]);
        } else {
          setPlayer1(attackedPlayer);
          setPlayer2(enemy);
          setGameData((prev) => ({ ...prev, activeBattle: { ...prev.activeBattle, players: [attackedPlayer, enemy] }, battleLog: finalLog }));
        }
      }, 1000);
    }
  };

return (
  <div
    className={`${styles.flexBetween} ${styles.gameContainer}`}
    style={{
      backgroundImage: `url(${bgImage})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
      minHeight: "100vh",
    }}
  >
    {showAlert?.status && (
      <Alert type={showAlert.type} message={showAlert.message} />
    )}

    <PlayerInfo player={player2} playerIcon={player02Icon} mt />

    <div className={`${styles.flexCenter} flex-col my-10`}>
      <Card card={player2} title={player2?.name} cardRef={player2Ref} playerTwo />

      <div className="flex items-center flex-row">
        <ActionButton
          imgUrl={attack}
          handleClick={() => makeAMove(1)}
          restStyles="mr-2 hover:border-yellow-400"
        />
        <Card
          card={player1}
          title={player1?.name}
          cardRef={player1Ref}
          restStyles="mt-3"
        />
        <ActionButton
          imgUrl={defense}
          handleClick={() => makeAMove(2)}
          restStyles="ml-6 hover:border-red-600"
        />
      </div>
    </div>

    <PlayerInfo player={player1} playerIcon={player01Icon} />
    <GameInfo />
  </div>
);
};

export default Battle;