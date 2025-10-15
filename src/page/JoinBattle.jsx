import React from 'react';
import { useNavigate } from 'react-router-dom';

import { PageHOC } from '../components';
import styles from '../styles';

const JoinBattle = () => {
  const navigate = useNavigate();

  return (
    <>
      <h2 className={styles.joinHeadText}>Available Battles:</h2>
        <p className={styles.joinLoading}>
            This feature is not available for single-player mode.
        </p>
      <p className={styles.infoText} onClick={() => navigate('/create-battle')}>
        Create a new battle
      </p>
    </>
  );
};

const JoinBattlePage = PageHOC(
  JoinBattle,
  <>Join <br /> a Battle</>,
  <>Join already existing battles</>,
);

export default JoinBattlePage;