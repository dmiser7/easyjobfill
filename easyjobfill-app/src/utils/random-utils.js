/*
* File:
*     random-utils.js
* 
* Description:
*     Random utilities
*/

/**
 * Genearte a random number
 */
export function generateRandomNumber(min, max) {
    const randomNumber = Math.floor(Math.random() * ( max - min + 1 )) + min; 
    return randomNumber;
};

export default {
    generateRandomNumber, 
}
