import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import CustomButton from './CustomButton';
import { useGlobalContext } from '../context';
import { alertIcon, gameRules } from '../assets';
import styles from '../styles';

const GameInfo = () => {
  const { contract, gameData, setErrorMessage, setShowAlert } = useGlobalContext();
  const [toggleSidebar, setToggleSidebar] = useState(false);
  const navigate = useNavigate();

  const handleBattleExit = async () => {
    const battleName = gameData.activeBattle.name;

    try {
      await contract.quitBattle(battleName);
      setShowAlert({ status: true, type: 'info', message: `You're quitting the ${battleName}` });
    } catch (error) {
      setErrorMessage(error);
    }
  };

  return (
    <>
      {/* Info Icon */}
      <div className={`${styles.gameInfoIconBox}`}>
        <div
          className={`${styles.gameInfoIcon} ${styles.flexCenter}`}
          onClick={() => setToggleSidebar(true)}
        >
          <img src={alertIcon} alt="info" className={styles.gameInfoIconImg} />
        </div>
      </div>

      {/* Sidebar */}
      <div
        className={`${styles.gameInfoSidebar} ${
          toggleSidebar ? 'translate-x-0' : 'translate-x-full'
        } ${styles.glassEffect} ${styles.flexBetween} backdrop-blur-2xl shadow-lg`}
        style={{
          width: '360px',
          background: 'rgba(25, 25, 35, 0.8)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          transition: 'all 0.4s ease-in-out',
          zIndex: 50,
        }}
      >
        <div className="flex flex-col h-full justify-between">
          {/* Header + Close */}
          <div>
            <div className={styles.gameInfoSidebarCloseBox}>
              <div
                className={`${styles.flexCenter} ${styles.gameInfoSidebarClose}`}
                onClick={() => setToggleSidebar(false)}
              >
                ✕
              </div>
            </div>

            <h3 className={`${styles.gameInfoHeading} mb-4`}>Game Rules:</h3>

            {/* Rules List */}
            <div className="space-y-3 text-white">
              {gameRules.map((rule, index) => (
                <p
                  key={`game-rule-${index}`}
                  className="font-rajdhani text-lg leading-relaxed text-white/90"
                >
                  <span className="text-siteViolet font-bold">{index + 1}.</span> {rule}
                </p>
              ))}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-4 mt-10">
            <CustomButton
              title="Change Battleground"
              handleClick={() => navigate('/battleground')}
            />
            <CustomButton title="Exit Battle" handleClick={handleBattleExit} />
          </div>
        </div>
      </div>
    </>
  );
};

export default GameInfo;
