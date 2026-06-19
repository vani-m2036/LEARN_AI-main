import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom'; // Import React Router's useLocation hook
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useCoins } from "./CoinsContext"; 


// Initialize the Google Generative AI client
const genAI = new GoogleGenerativeAI('AIzaSyCwE5F3pc4-DS8SuoxM3XI13ukLQj2wgI0'); // Use your actual API key

const addCoins = ({ coinsToAdd, setCoins }) => {
  if (typeof coinsToAdd !== "number" || isNaN(coinsToAdd)) {
    console.error(`Invalid coinsToAdd: ${coinsToAdd}`);
    return; // Exit early if coinsToAdd is invalid
  }

  console.log(`Coins to Add: ${coinsToAdd}`);
  setCoins((prevCoins) => (prevCoins - 1) + Math.max(coinsToAdd, 0));

};

const MCQPracticeApp = () => {
  const location = useLocation();
  const pdfText = location.state?.pdfText || '';

  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(5 * 60); // 5 minutes in seconds
  const [quizEnded, setQuizEnded] = useState(false);
  const [finalTime, setFinalTime] = useState(null); // New state for final time
  const { coins, setCoins } = useCoins();
  const [coinsAdded, setCoinsAdded] = useState(false);
  const [earnedCoins, setEarnedCoins] = useState(0);

useEffect(() => {
  if (quizEnded || currentQuestionIndex >= questions.length) {
    const coins = calculateCoins();
    setEarnedCoins(coins);
    addCoins({ coinsToAdd: coins, setCoins });
  }
}, [quizEnded, currentQuestionIndex]);

const handleQuizEnd = () => {
  if (!coinsAdded) {
    const earnedCoins = calculateCoins();
    addCoins({ coinsToAdd: earnedCoins, setCoins });
    setCoinsAdded(true);
  }
};

useEffect(() => {
  if (quizEnded || currentQuestionIndex >= questions.length) {
    handleQuizEnd();
  }
}, [quizEnded, currentQuestionIndex, coinsAdded]);


  // useEffect(() => {
  //   if (isNaN(coins)) {
  //     console.error("Coins state is NaN. Resetting to default.");
  //     setCoins(100); // Reset to default value
  //   }
  // }, [coins]);

  useEffect(() => {
    if (pdfText) {
      generateQuestions(pdfText);
    }
  }, [pdfText]);

  useEffect(() => {
    if (timeLeft > 0 && !quizEnded) {
      const timerId = setTimeout(() => setTimeLeft(prevTime => prevTime - 1), 1000);
      return () => clearTimeout(timerId);
    } else if (timeLeft === 0 && !quizEnded) {
      endQuiz();
    }
  }, [timeLeft, quizEnded]); // Dependency on both `timeLeft` and `quizEnded`

  const endQuiz = () => {
    setQuizEnded(true);
    if (finalTime === null) { // Update finalTime only once
      setFinalTime(5 * 60 - timeLeft); // Calculate time taken when quiz ends
    }
    // setTimeLeft(0); // Freeze the time at 0
  };

  const restartQuiz = () => {
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setTimeLeft(5 * 60); // Reset the timer to 5 minutes
    setQuizEnded(false);
    setFinalTime(null); // Reset finalTime for the new quiz
    setLoading(true); 
    generateQuestions(pdfText);
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  };

  const calculateCoins = () => {
    console.log('Calculating coins...');
    
    const totalQuestions = questions.length;
    if (totalQuestions === 0) {
      console.warn("No questions available. Skipping coin calculation.");
      return 0; // Avoid division by zero errors
    }
  
    const timefixed = Math.max(0, timeLeft); // Ensure timeLeft isn't negative
    const timeTaken = 5 * 60 - timefixed;
    const scoreRatio = score / totalQuestions; // Ratio of correct answers
    const timePenalty = Math.min(1, Math.max(0, timeTaken / (5 * 60))); // Clamp time penalty between 0 and 1
  
    const earnedCoins = Math.max(0, (scoreRatio * 100) * (1 - timePenalty)); // Calculate earned coins
    console.log(`Score: ${score}, Total Questions: ${totalQuestions}`);
    console.log(`Time Taken: ${timeTaken}, Score Ratio: ${scoreRatio}, Time Penalty: ${timePenalty}`);
    console.log(`Earned Coins (before rounding): ${earnedCoins}`);
  
    return Math.round(earnedCoins); // Return the rounded coins to be added
  };


  // Update generateQuestions to use fetchWithRetry
  const generateQuestions = async (context) => {
    setLoading(true);
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });
      
      // Use the refined prompt with a strict JSON structure
      const prompt = `
        Generate 10 multiple-choice questions based on the following text: 
        "${context}". 
        The questions should cover various topics within the text. 
        Please format the response strictly as a JSON array, where each element is an object with the following structure:
        [
          {
            "question": "The text that forms the question",
            "options": [
              "Option 1",
              "Option 2",
              "Option 3",
              "Option 4"
            ],
            "correctAnswer": 0 // index of the correct answer (0-based)
          },
          // Repeat for 10 questions
        ]
        Make sure the JSON is valid and doesn't include extra information or formatting.
      `;
      
      // Use fetchWithRetry to retry the request if it fails
      const result = await model.generateContent(prompt);
  
      // Log the raw API response for debugging purposes
      console.log('Raw API Response:', result);
  
      // Check if result.response.text exists and log it
      const response = await result.response;
      const Text = response.text();
      const responseText = Text.replace(/```json\n|\n```/g, '').trim()
      if (responseText) {
        console.log('Response Text:', responseText);
  
        // Try to parse the responsText
        let questions;
        try {
          // If the responseText seems to be valid JSON, parse it
          questions = JSON.parse(responseText);
        } catch (parseError) {
          console.error("Parsing error:", parseError);
          throw new Error("The AI response format was invalid. Please try again.");
        }
  
        // Check if the parsed questions are valid
        if (Array.isArray(questions) && questions.every(q => q.question && q.options && typeof q.correctAnswer === "number")) {
          setQuestions(questions);
        } else {
          throw new Error("The AI response did not contain valid quiz data.");
        }
      } else {
        throw new Error("API response does not contain 'text' field.");
      }
    } catch (error) {
      console.error('Error generating questions:', error);
      setQuestions([]); // Set empty array to prevent undefined errors
      alert("Failed to generate questions. Please try again.");
    }
    setLoading(false);
  };

  // Handle selecting an answer
  const handleAnswerSelection = (index) => {
    setSelectedAnswer(parseInt(index));
  };

  // Move to the next question
  const handleNextQuestion = () => {
    if (selectedAnswer !== null) {
      if (selectedAnswer === questions[currentQuestionIndex].correctAnswer) {
        setScore(prev => prev + 1);
      }
      setSelectedAnswer(null);
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  // Format time in mm:ss
  // const formatTime = (seconds) => {
  //   const minutes = Math.floor(seconds / 60);
  //   const remainingSeconds = seconds % 60;
  //   return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
  // };

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading questions...</div>;
  }

  if (quizEnded || currentQuestionIndex >= questions.length) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Quiz Ended</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold mb-4">Your final score: {score} / {questions.length}</p>
            <p>Time taken: {5 * 60 - timeLeft} seconds</p>
            <p> Coins Earned : {earnedCoins}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>MCQ Practice App</CardTitle>
          <div className="flex justify-between items-center">
            <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
            <span className="font-semibold">Time left: {formatTime(timeLeft)}</span>
          </div>
        </CardHeader>
        <CardContent>
          <h2 className="text-lg font-semibold mb-4">{currentQuestion.question}</h2>
          <RadioGroup value={selectedAnswer?.toString()} onValueChange={handleAnswerSelection}>
            {currentQuestion.options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2 mb-2">
                <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                <Label htmlFor={`option-${index}`}>{option}</Label>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button onClick={handleNextQuestion} disabled={selectedAnswer === null}>
            {currentQuestionIndex === questions.length - 1 ? 'Finish' : 'Next'}
          </Button>
          <Button variant="outline" onClick={endQuiz}>End Quiz</Button>
          <Button variant="outline" onClick={restartQuiz}>Restart Quiz</Button>
        </CardFooter>
        <Progress value={(currentQuestionIndex / questions.length) * 100} className="mt-4" />
      </Card>
    </div>
  );
};

export default MCQPracticeApp;
