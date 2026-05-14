import bcrypt from "bcrypt";

/**
 * @description Hashes a string using bcrypt
 */
export const hashPassword = async (password) => {
    return await bcrypt.hash(password, 10);
};

/**
 * @description Pick a random element from an array
 */
export const getRandomElement = (array) => {
    return array[Math.floor(Math.random() * array.length)];
};

/**
 * @description Generate a random number between min and max
 */
export const getRandomNumber = (min, max) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};
