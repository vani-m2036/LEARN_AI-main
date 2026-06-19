import React, { useState, useEffect, useRef } from 'react';
import { Upload, File, X, ChevronLeft, ChevronRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import pdfToText from 'react-pdftotext'; // Importing the library
import { useNavigate } from 'react-router-dom';
import MCQPracticeApp from './MCQPracticeApp';// Correct import for React Router v6
import Markdown from 'react-markdown';
import { useCoins } from "./CoinsContext";


// API setup for GoogleGenerativeAI
const API_KEY = "YOUR_API_KEY";
const genAI = new GoogleGenerativeAI('AIzaSyCwE5F3pc4-DS8SuoxM3XI13ukLQj2wgI0');

const deductCoinsForTokens = ({ tokenCount, setCoins }) => {
  if (typeof tokenCount !== "number" || isNaN(tokenCount)) {
    console.error(`Invalid tokenCount: ${tokenCount}`);
    return; // Exit early if tokenCount is invalid
  }

  const coinsToDeduct = Math.floor(tokenCount / 1000);
  console.log(`Coins to Deduct: ${coinsToDeduct}`);
  setCoins((prevCoins) => {
    const safePrevCoins = prevCoins - 1; // Handle null or undefined
    const newCoins = Math.max(safePrevCoins - coinsToDeduct, 0);
    console.log(`Prev Coins: ${safePrevCoins}, Coins to Deduct: ${coinsToDeduct}, New Coins: ${newCoins}`);
    return newCoins;
  });
};

// DoubtSection for AI Question answering
export function DoubtSection({ pdfText = "" , coins, setCoins}) {
  const [userQuestion, setUserQuestion] = useState("");
  const [botResponse, setBotResponse] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAskQuestion = async () => {
    if (!userQuestion.trim()) {
      setError("Please enter a question.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });
      const prompt = `Based on the following chapter content, answer the student's question. If the question is not related to the chapter, politely inform the student to ask questions only related to the chapter content.

Chapter content:
${pdfText}

Student's question: ${userQuestion}`;

      const result = await model.generateContent(prompt);
      const response = result.response;
      if (response.usageMetadata) {
        const totalTokensUsed = response.usageMetadata.totalTokenCount;
        console.log(`Tokens consumed: ${totalTokensUsed}`);
        deductCoinsForTokens({totalTokensUsed, setCoins});
        console.log(coins);
      }

      if (response && response.text) {
        if (response.usageMetadata) {
          const totalTokensUsed = response.usageMetadata.totalTokenCount;
          console.log(`Tokens consumed: ${totalTokensUsed}`);
          deductCoinsForTokens({totalTokensUsed, setCoins});
          console.log(coins);
        }
        setBotResponse(response.text);
      } else {
        throw new Error("Invalid response format.");
      }
    } catch (error) {
      console.error("Error asking question:", error);
      setError("Failed to get an answer from the AI. Using fallback method.");
      // Fallback method: Simple keyword matching
      const fallbackResponse = generateFallbackResponse(userQuestion, pdfText);
      setBotResponse(fallbackResponse);
    } finally {
      setIsLoading(false);
    }
  };

  const generateFallbackResponse = (question, content) => {
    const keywords = question.toLowerCase().split(' ');
    const contentLower = content.toLowerCase();
    const relevantSentences = content.split('.').filter(sentence =>
      keywords.some(keyword => sentence.toLowerCase().includes(keyword))
    );

    if (relevantSentences.length < 0) {
      return `I found some relevant information that might help answer your question: "${relevantSentences.join('. ')}"`;
    } else {
      return "I'm sorry, I couldn't find specific information related to your question in the provided content. Could you please rephrase your question or ask about a topic covered in the chapter?";
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Doubt Section</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex space-x-2">
            <Input
              type="text"
              placeholder="Ask your question here..."
              value={userQuestion}
              onChange={(e) => setUserQuestion(e.target.value)}
              className="flex-1"
            />
            <Button onClick={handleAskQuestion} disabled={isLoading}>
              {isLoading ? "Asking..." : "Ask"}
            </Button>
          </div>
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {botResponse && (
            <div className="bg-gray-100 p-4 rounded-md">
              <h4 className="font-semibold mb-2">Answer:</h4>
              <ReactMarkdown>{botResponse}</ReactMarkdown>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}


export default function AddJobpage() {
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [pdfText, setPdfText] = useState("");
  const [pdfError, setPdfError] = useState(null);
  const [loading, setLoading] = useState(false);

  const [apiError, setApiError] = useState(null);
  const [apiData, setApiData] = useState(null);

  const [title, setTitle] = useState('');
  const [type, setType] = useState('Summary/Notes');
  const [description, setDescription] = useState(' ');
  const { coins, setCoins } = useCoins();
  useEffect(() => {
    if (isNaN(coins)) {
      console.error("Coins state is NaN. Resetting to default.");
      setCoins(100); // Reset to default value
    }
  }, [coins]);

  const notesRef = useRef(null);
  const practiceRef = useRef(null);
  const navigate = useNavigate(); // Initialize navigate

  const goToPracticePage = () => {
    navigate('/practice', { state: { pdfText } }); // Use navigate instead of history.push
  };

  const addJob = async (newJob) => {
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newJob) // Pass newJob data to the server
      });

      if (!res.ok) {
        throw new Error(`Failed to add job: ${res.statusText}`);
      }

      // Attempt to parse JSON only if response type is JSON
      const data = res.headers.get('Content-Type')?.includes('application/json')
        ? await res.json()
        : null;

      return data;
    } catch (error) {
      console.error('Error adding job:', error);
      return { error: error.message };
    }
  };

  function stripMarkdown(markdownText) {
    // Remove bold (e.g., **bold** or __bold__)
    let cleanedText = markdownText.replace(/(\*\*|__)(.*?)\1/g, '$2');
  
    // Remove italic (e.g., *italic* or _italic_)
    cleanedText = cleanedText.replace(/(\*|_)(.*?)\1/g, '$2');
  
    // Remove headers (e.g., # Header 1, ## Header 2, etc.)
    cleanedText = cleanedText.replace(/^(#{1,6})\s*(.*)/gm, '$2'); 
  
    // Remove links (e.g., [link](url))
    cleanedText = cleanedText.replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1');
    
    // Remove lists (bulleted or numbered)
    cleanedText = cleanedText.replace(/^\s*[\*\+-]\s+/gm, ''); // Bulleted lists
    cleanedText = cleanedText.replace(/^\s*\d+\.\s+/gm, ''); // Numbered lists
  
    // Remove code blocks and inline code
    cleanedText = cleanedText.replace(/`{1,3}([^`]+)`{1,3}/g, '$1');
    cleanedText = cleanedText.replace(/```[^`]*```/g, '');
  
    return cleanedText;
  }
  
  const handleAddJob = async () => {
    setLoading(true);
    setApiError(null);

    const newJob = {
      title,
      description,
      type
    };

    try {
      const result = await addJob(newJob);

      if (result?.error) {
        setApiError(result.error);
      } else {
        <Markdown>setApiData("History added successfully!");</Markdown>
        

      }
    } catch (error) {
      setApiError("An error occurred while adding the History.");
    } finally {
      setLoading(false);
    }
  };



  const extractTitleAndDescription = () => {
    if (!apiData) return;

    const sentences = apiData.split(".");
    const paragraphs = apiData.split("\n");

    // Set the title as the first sentence
    setTitle(sentences[0] || "Untitled");

    // Set the description as the first paragraph
    setDescription(paragraphs[0] || "No description available.");
  };

  const parseTitleAndDescription = () => {
    if (!apiData) return;

    // Split into paragraphs based on double newlines (assuming paragraphs are separated this way)
    const paragraphs = apiData.trim().split(/\n\s*\n/);

    // Use the first paragraph's first sentence as the title if possible
    const title = paragraphs[0]?.split(".")[0].trim() || "Untitled";

    // Combine all paragraphs after the first one as the description
    const description = paragraphs.slice(1).join("\n").trim() || "No description available.";

    setTitle(title);
    setDescription(description);
  };
  // Function to handle file upload and PDF text extraction
  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      extractTextFromPdf(selectedFile); // Extract text from the PDF on upload
    } else {
      alert('Please select a valid PDF file.');
    }
  };

  // Function to extract text from the PDF using react-pdftotext
  const extractTextFromPdf = async (pdfFile) => {
    try {
      const text = await pdfToText(pdfFile); // Extract text using the library
      setPdfText(text); // Set the extracted text
      console.log("Extracted PDF Text:", text); // Log the text
    } catch (error) {
      console.error("Failed to extract text from PDF:", error);
      setPdfError("Failed to extract text from PDF. Please try again.");
    }
  };




  // Function to generate notes based on extracted PDF text
  const fetchData = async () => {
    setLoading(true);
    setApiError(null);

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });
      const prompt = `You are a tutor helping students prepare for their exams. Here is the text of the pdf of their chapter:\n${pdfText}\nsummarize it into a max 3 pages note try to add formulas if you find any in the text of the chapter.`;
      const result = await model.generateContent(prompt);

      console.log("API Result:", result);
      const response = result.response;

      if (response && response.text) {
        setApiData(response.text); // Set the generated notes
        console.log("Generated Notes:", response.text);
        if (response.usageMetadata) {
          if (response.usageMetadata) {
            const totalTokensUsed = response.usageMetadata.totalTokenCount;
            console.log(`Tokens consumed: ${totalTokensUsed}`);
            deductCoinsForTokens({ tokenCount: totalTokensUsed, setCoins });
            console.log(`Coins after deduction in fetchData: ${coins}`);
          }}
      } else {
        throw new Error("Invalid response format.");
      }
    } catch (error) {
      console.error("API Error:", error);
      setApiError("Failed to generate content. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // Remove file and reset the state
  const removeFile = () => {
    setFile(null);
    setUploadProgress(0);
    setPdfError(null);
  };

  // Scroll to a specific section (Notes or Practice)
  const scrollToSection = (ref) => {
    if (ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-gray-100 items-center">
      <div className="w-full border-b border-gray-200 bg-white p-4">
        <h1 className="text-2xl font-bold text-center">Chapter</h1>
      </div>

      <div className="w-full bg-white border-b border-gray-200 p-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-xl font-semibold text-center">File Uploader</h2>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
        <div className="space-y-4">
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <label htmlFor="dropzone-file" className="flex items-center px-4 py-2 bg-purple-500 text-white rounded-full cursor-pointer hover:bg-purple-600 transition-colors">
                <Upload className="w-5 h-5 mr-2" />
                Upload PDF
                <input id="dropzone-file" type="file" className="hidden" onChange={handleFileChange} accept=".pdf" />
              </label>
              {file && (
                <div className="flex items-center bg-gray-100 rounded-full px-3 py-1">
                  <File className="w-5 h-5 mr-2 text-purple-500" />
                  <span className="text-sm font-medium truncate max-w-[200px]">{file.name}</span>
                  <button onClick={removeFile} className="ml-2 text-red-500 hover:text-red-700 p-1">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4 min-h-[600px] flex flex-col">
            {file ? (
              <div className="flex-grow flex items-center justify-center">
                {pdfError ? (
                  <p className="text-red-500">{pdfError}</p>
                ) : (
                  <p>PDF loaded successfully. Extracted text is ready.</p>
                )}
              </div>
            ) : (
              <div className="flex-grow flex items-center justify-center text-gray-500">
                <p className="text-xl">Upload a PDF file to view its contents</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <DoubtSection pdfText={pdfText} />

          <div className="grid grid-cols-2 gap-4">
            {/* Notes Generation Button */}
            <Button
              className="bg-white text-purple-600 hover:bg-gray-50"
              onClick={() => {
                scrollToSection(notesRef);
                fetchData();
              }}
            >
              Generate Notes
            </Button>

            {/* Dummy Practice Button */}
            <Button
              className="bg-white text-purple-600 hover:bg-gray-50"
              onClick={goToPracticePage}
            >
              Practice
            </Button>
          </div>
        </div>
      </div>

      {/* Notes Section */}
      <div ref={notesRef} className="bg-white p-4 border-t mt-4">
        <h2 className="text-xl font-semibold">Generated Notes</h2>
        {loading ? (
          <p>Loading...</p>
        ) : apiError ? (
          <p className="text-red-500">{apiError}</p>
        ) : (
          <>
            <ReactMarkdown>{apiData || "No notes generated yet."}</ReactMarkdown>

            {/* Form to extract title and description */}
            <div className="mt-4">
        <h3 className="text-lg font-semibold">Title & Description</h3>
        <form className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
            <input
  type="text"
  id="title"
  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm hidden"
  value={title}
  onChange={(e) => setTitle(e.target.value)}
  placeholder="Enter title here"
/>


            {/* Render parsed markdown for the title */}
            <div className="mt-2">
              <ReactMarkdown className="mt-1 text-gray-700">
                {title || "No title provided"}
              </ReactMarkdown>
            </div>
          </div>


          <div>
      {/* Hidden Textarea */}
      <textarea
        id="description"
        className="mt-1 block w-full border-gray-300 rounded-md shadow-sm hidden"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Enter description here"
        rows={4}
      ></textarea>

      {/* Render parsed Markdown */}
      <div className="mt-4">
        <h3 className="text-lg font-semibold">Description</h3>
        <div className="text-gray-700">
          <ReactMarkdown>
            {description || "No description provided"}
          </ReactMarkdown>
        </div>
      </div>
    </div>
                <button
                  type="button"
                  className="bg-indigo-500 text-white px-4 py-2 rounded-md hover:bg-indigo-600 w-1/4 h-1/4"
                  onClick={parseTitleAndDescription} // Updated to call parse function

                >
                  Title & Description
                </button>

              </form>
              <button
                type="button"
                
                className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 w-1/4 h-1/4"
                onClick={handleAddJob}
              >
                Save Notes
              </button>


              <div className="mt-4 p-4 border rounded-md">
                <h3 className="text-lg font-semibold"></h3>


                <div className="mt-4">
                  <strong></strong>
                  <ReactMarkdown className="mt-1 text-gray-700">
                   
                  </ReactMarkdown>
                </div>

              </div>

            </div>
          </>
        )}
      </div>


    </div>
  );
}
