import React, { useState, useEffect, useCallback } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import type { TicTacToeBoard } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const WinningCombinations = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

const checkWinner = (board: TicTacToeBoard) => {
  for (const combination of WinningCombinations) {
    const [a, b, c] = combination;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
};

export const TicTacToe: React.FC = () => {
  const [board, setBoard] = useState<TicTacToeBoard>(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState<boolean>(true);
  const [winner, setWinner] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const isBoardFull = board.every(cell => cell !== null);

  const handlePlayerMove = (index: number) => {
    if (board[index] || winner || !isPlayerTurn) return;
    const newBoard = [...board];
    newBoard[index] = 'X';
    setBoard(newBoard);
    setIsPlayerTurn(false);
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
    setWinner(null);
  };

  const getAiMove = useCallback(async (currentBoard: TicTacToeBoard) => {
    setLoading(true);
    const prompt = `You are playing Tic-Tac-Toe. The current board is represented by this array: ${JSON.stringify(currentBoard)}. 'X' is the player, 'O' is you. It is your turn. Return the index (0-8) of the best square to place your 'O'. The board is 0-indexed from top-left to bottom-right. Only choose an empty square (value is null).`;
    
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              move: {
                type: Type.INTEGER,
                description: "The index from 0 to 8 for the next move.",
              },
            },
            required: ["move"],
          }
        }
      });
      
      const jsonResponse = JSON.parse(response.text);
      const aiMove = jsonResponse.move;

      if (typeof aiMove === 'number' && aiMove >= 0 && aiMove <= 8 && !currentBoard[aiMove]) {
        const newBoard = [...currentBoard];
        newBoard[aiMove] = 'O';
        setBoard(newBoard);
        setIsPlayerTurn(true);
      } else {
        // Fallback if AI returns invalid move
        const availableMoves = currentBoard.map((val, idx) => val === null ? idx : null).filter(val => val !== null);
        if(availableMoves.length > 0) {
            const randomMove = availableMoves[Math.floor(Math.random() * availableMoves.length)] as number;
            const newBoard = [...currentBoard];
            newBoard[randomMove] = 'O';
            setBoard(newBoard);
            setIsPlayerTurn(true);
        }
      }
    } catch (error) {
      console.error("Error getting AI move:", error);
       // Fallback on error
       const availableMoves = currentBoard.map((val, idx) => val === null ? idx : null).filter(val => val !== null);
       if(availableMoves.length > 0) {
           const randomMove = availableMoves[Math.floor(Math.random() * availableMoves.length)] as number;
           const newBoard = [...currentBoard];
           newBoard[randomMove] = 'O';
           setBoard(newBoard);
           setIsPlayerTurn(true);
       }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const gameWinner = checkWinner(board);
    if (gameWinner) {
      setWinner(gameWinner);
    } else if (!isPlayerTurn && !isBoardFull) {
      getAiMove(board);
    }
  }, [board, isPlayerTurn, isBoardFull, getAiMove]);
  
  const headerGradient = 'from-blue-400 to-cyan-500';
  const buttonColor = 'bg-blue-600 hover:bg-blue-700';

  return (
    <div className="flex flex-col items-center justify-center p-4 h-full text-white">
      <h2 className={`text-3xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r ${headerGradient}`}>Tic-Tac-Toe</h2>
      <div className="grid grid-cols-3 gap-2 w-64 h-64 md:w-80 md:h-80">
        {board.map((value, index) => (
          <button
            key={index}
            onClick={() => handlePlayerMove(index)}
            className="bg-gray-800 rounded-lg flex items-center justify-center text-5xl font-bold transition-colors duration-200 hover:bg-gray-700 disabled:cursor-not-allowed"
            disabled={!isPlayerTurn || !!value || !!winner}
          >
            {value === 'X' && <span className="text-cyan-400">{value}</span>}
            {value === 'O' && <span className="text-pink-500">{value}</span>}
          </button>
        ))}
      </div>
      <div className="mt-6 text-center h-16">
        {winner ? (
          <p className="text-2xl font-semibold">{winner === 'X' ? 'You Win! 🎉' : 'AI Wins! 🤖'}</p>
        ) : isBoardFull ? (
          <p className="text-2xl font-semibold">It's a Draw! 🤝</p>
        ) : loading ? (
          <p className="text-xl animate-pulse">AI is thinking...</p>
        ) : (
          <p className="text-xl">{isPlayerTurn ? 'Your Turn (X)' : 'AI\'s Turn (O)'}</p>
        )}
        {(winner || isBoardFull) && (
          <button onClick={resetGame} className={`mt-4 px-6 py-2 rounded-lg transition-colors ${buttonColor}`}>
            Play Again
          </button>
        )}
      </div>
    </div>
  );
};
