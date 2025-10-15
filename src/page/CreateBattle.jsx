import React from 'react';
import { useNavigate } from 'react-router-dom';

import styles from '../styles';
import { useGlobalContext } from '../context';
import { CustomButton, CustomInput, PageHOC } from '../components';

const CreateBattle = () => {
  const { setGameData, playerName, battleName, setBattleName, setErrorMessage } = useGlobalContext();
  const navigate = useNavigate();

  const handleClick = () => {
    if (battleName.trim() === '' || playerName.trim() === '') {
        setErrorMessage('Please provide a player name and a battle name!');
        return;
    }
    
    const player1 = { name: playerName, health: 25, mana: 10, att: 5, def: 3 };
    const player2 = { name: 'Computer', health: 25, mana: 10, att: 4, def: 4 };

    setGameData({
        activeBattle: {
            name: battleName,
            players: [player1, player2],
            turn: player1.name,
            winner: null,
        },
        battleLog: [`Battle "${battleName}" started between ${player1.name} and ${player2.name}`]
    });
    
    navigate(`/battle/${battleName}`);
  };

  return (
    <>
      <div className="flex flex-col mb-5">
        <CustomInput
          label="Battle"
          placeHolder="Enter battle name"
          value={battleName}
          handleValueChange={setBattleName}
        />

        <CustomButton
          title="Create Battle"
          handleClick={handleClick}
          restStyles="mt-6"
        />
      </div>
      <p className={styles.infoText} onClick={() => navigate('/join-battle')}>
        Or join already existing battles
      </p>
    </>
  );
};

const CreateBattlePage = PageHOC(
  CreateBattle,
  <>Create <br /> a new Battle</>,
  <>Create your own battle and wait for other players to join you</>,
);

export default CreateBattlePage;