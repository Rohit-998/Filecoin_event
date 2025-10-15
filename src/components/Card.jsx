import React, { useMemo } from 'react';
import Tilt from 'react-parallax-tilt';
import styles from '../styles';
import { allCards } from '../assets';

const generateRandomCardImage = () => 
  allCards[Math.floor(Math.random() * allCards.length)];

const Card = ({ card, title, restStyles, cardRef, playerTwo }) => {
  // 👇 Generate the image once per card/player type
  const img = useMemo(() => generateRandomCardImage(), [playerTwo]);

  return (
    <Tilt>
      <div ref={cardRef} className={`${styles.cardContainer} ${restStyles}`}>
        <img src={img} alt="ace_card" className={styles.cardImg} />

        {/* Attack */}
        <div className={`${styles.cardPointContainer} sm:left-[21.2%] left-[22%] ${styles.flexCenter}`}>
          <p className={`${styles.cardPoint} text-yellow-400`}>
            {card?.att ?? 0}
          </p>
        </div>

        {/* Defense */}
        <div className={`${styles.cardPointContainer} sm:right-[14.2%] right-[15%] ${styles.flexCenter}`}>
          <p className={`${styles.cardPoint} text-red-700`}>
            {card?.def ?? 0}
          </p>
        </div>

        {/* Title */}
        <div className={`${styles.cardTextContainer} ${styles.flexCenter}`}>
          <p className={styles.cardText}>{title}</p>
        </div>

        {/* Mana (bottom corner, same style you already have) */}
        <div className="absolute bottom-2 right-2 bg-blue-600 text-white text-xs px-2 py-1 rounded-md">
          Mana: {card?.mana ?? 0}
        </div>
      </div>
    </Tilt>
  );
};

export default Card;
