import React from 'react';
import { useNavigate } from 'react-router-dom';

import { CustomButton, CustomInput, PageHOC } from '../components';
import { useGlobalContext } from '../context';

const Home = () => {
  const { playerName, setPlayerName, setErrorMessage } = useGlobalContext();
  const navigate = useNavigate();

  const handleClick = () => {
    if (!playerName || !playerName.trim()) {
        setErrorMessage("Please enter a valid player name!");
        return;
    }
    navigate('/create-battle');
  };

  return (
      <div className="flex flex-col">
        <CustomInput
          label="Name"
          placeHolder="Enter your player name"
          value={playerName}
          handleValueChange={setPlayerName}
        />

        <CustomButton
          title="Register"
          handleClick={handleClick}
          restStyles="mt-6"
        />
      </div>
  );
};

const HomeWithHOC = PageHOC(
  Home,
  <>
    Welcome to Avax Gods <br /> a Web3 Card Game
  </>,
  <>
    Enter your name to start playing <br /> the ultimate Battle Card Game
  </>,
);

export default HomeWithHOC;