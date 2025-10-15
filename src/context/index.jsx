import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storeGameReplay } from '../utils/storage';

const GlobalContext = createContext();

export const GlobalContextProvider = ({ children }) => {
  const [playerName, setPlayerName] = useState('');
  const [battleGround, setBattleGround] = useState('bg-astral');
  const [gameData, setGameData] = useState({ activeBattle: null, battleLog: [] });
  const [showAlert, setShowAlert] = useState({ status: false, type: 'info', message: '' });
  const [battleName, setBattleName] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const player1Ref = useRef();
  const player2Ref = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    const isBattleground = localStorage.getItem('battleground');
    if (isBattleground) setBattleGround(isBattleground);
    else localStorage.setItem('battleground', 'bg-astral');
  }, []);

  useEffect(() => {
    if (gameData?.activeBattle?.winner) {
        const { winner, players } = gameData.activeBattle;

        const replay = {
            battleName: gameData.activeBattle.name,
            winnerName: winner,
            player1: players[0],
            player2: players[1],
            log: gameData.battleLog,
            timestamp: new Date().toISOString()
        };

        storeGameReplay(replay).then(cid => {
             if (cid) {
                setShowAlert({
                    status: true,
                    type: 'info',
                    message: `Match ended! Replay stored. CID: ${cid}`,
                });
             } else {
                setShowAlert({
                    status: true,
                    type: 'failure',
                    message: `Match ended, but failed to store the replay.`,
                });
             }
        });
        
        setTimeout(() => navigate('/create-battle'), 7000);
    }
  }, [gameData.activeBattle?.winner, navigate]);

  useEffect(() => {
    if (showAlert?.status) {
      const timer = setTimeout(() => {
        setShowAlert({ status: false, type: 'info', message: '' });
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [showAlert]);

  useEffect(() => {
    if (errorMessage) {
      setShowAlert({ status: true, type: 'failure', message: errorMessage });
      setErrorMessage('');
    }
  }, [errorMessage]);

  return (
    <GlobalContext.Provider
      value={{
        player1Ref,
        player2Ref,
        battleGround,
        setBattleGround,
        gameData,
        setGameData,
        playerName,
        setPlayerName,
        showAlert,
        setShowAlert,
        battleName,
        setBattleName,
        errorMessage,
        setErrorMessage,
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
};

export const useGlobalContext = () => useContext(GlobalContext);