import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Icon } from './Icon';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

type GameState = 'playing' | 'won' | 'lost' | 'start';

export const GuessTheNumber: React.FC = () => {
    const [gameState, setGameState] = useState<GameState>('start');
    const [guesses, setGuesses] = useState<number[]>([]);
    const [hints, setHints] = useState<string[]>([]);
    const [userInput, setUserInput] = useState('');
    const [loading, setLoading] = useState(false);
    
    const targetNumber = useRef<number | null>(null);
    const remainingGuesses = 10 - guesses.length;

    const startNewGame = useCallback(async () => {
        setLoading(true);
        setGuesses([]);
        setHints([]);
        setUserInput('');
        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: "Pick a random integer between 1 and 100. Just return the number, nothing else.",
            });
            const number = parseInt(response.text.trim(), 10);
            if (!isNaN(number)) {
                targetNumber.current = number;
                setGameState('playing');
            } else {
                // Fallback
                targetNumber.current = Math.floor(Math.random() * 100) + 1;
                setGameState('playing');
            }
        } catch (error) {
            console.error("Error starting game:", error);
            targetNumber.current = Math.floor(Math.random() * 100) + 1; // Fallback
            setGameState('playing');
        } finally {
            setLoading(false);
        }
    }, []);

    const handleGuess = async () => {
        const guess = parseInt(userInput, 10);
        if (isNaN(guess) || guess < 1 || guess > 100) {
            return;
        }

        const newGuesses = [...guesses, guess];
        setGuesses(newGuesses);
        setUserInput('');
        setLoading(true);

        if (guess === targetNumber.current) {
            setGameState('won');
            setLoading(false);
            return;
        }

        if (newGuesses.length >= 10) {
            setGameState('lost');
            setLoading(false);
            return;
        }
        
        try {
            const comparison = guess > targetNumber.current! ? "too high" : "too low";
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: `The user is playing 'Guess the Number'. My secret number is ${targetNumber.current}. The user just guessed ${guess}, which is ${comparison}. Give them a short, creative hint without revealing the number. The previous hints were: ${hints.join(', ')}`,
            });
            setHints(prev => [...prev, `${guess}: ${response.text}`]);
        } catch (error) {
            console.error("Error getting hint:", error);
            setHints(prev => [...prev, `${guess}: That's not it!`]); // Fallback hint
        } finally {
            setLoading(false);
        }
    };

    if (gameState === 'start') {
        return (
             <div className="flex flex-col items-center justify-center p-4 h-full text-white">
                 <h2 className="text-3xl font-bold mb-4 text-cyan-400">Guess the Number</h2>
                 <p className="text-lg text-gray-400 mb-8 text-center max-w-md">I'm thinking of a number between 1 and 100. You have 10 guesses to find it!</p>
                 <button onClick={startNewGame} disabled={loading} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-lg font-semibold transition-colors disabled:bg-gray-500">
                     {loading ? 'Starting...' : 'Start Game'}
                 </button>
            </div>
        )
    }

    return (
        <div className="flex flex-col items-center p-4 h-full text-white">
            <h2 className="text-3xl font-bold mb-4 text-cyan-400">Guess the Number</h2>
            <p className="text-gray-400 mb-4">You have {remainingGuesses} guesses left.</p>
            
            <div className="w-full max-w-sm">
                {(gameState === 'won' || gameState === 'lost') ? (
                    <div className="text-center p-6 bg-gray-800 rounded-lg">
                        <h3 className="text-2xl font-bold mb-2">
                            {gameState === 'won' ? 'You Win! 🎉' : 'Game Over! 🤖'}
                        </h3>
                        <p className="text-lg mb-4">The number was {targetNumber.current}.</p>
                        <button onClick={startNewGame} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg">
                            Play Again
                        </button>
                    </div>
                ) : (
                    <div className="flex gap-2">
                        <input
                            type="number"
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleGuess()}
                            placeholder="Enter your guess"
                            className="w-full p-3 bg-gray-800 border-2 border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            disabled={loading}
                        />
                        <button onClick={handleGuess} disabled={loading || !userInput} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg disabled:bg-gray-500">
                            Guess
                        </button>
                    </div>
                )}
            </div>

            <div className="mt-6 w-full max-w-sm flex-grow bg-gray-800/50 rounded-lg p-4 overflow-y-auto">
                {loading && guesses.length < 10 && gameState === 'playing' && (
                    <p className="text-center animate-pulse">Thinking of a hint...</p>
                )}
                {hints.length > 0 ? (
                    <ul className="space-y-2 text-left">
                        {hints.map((hint, index) => (
                            <li key={index} className="text-gray-300 bg-gray-700 p-2 rounded-md">{hint}</li>
                        )).reverse()}
                    </ul>
                ) : !loading && (
                    <p className="text-center text-gray-500">Your hints will appear here.</p>
                )}
            </div>
        </div>
    );
};
