import React, { useState, useRef, useEffect } from 'react'
import interviewerImage from '../assets/Images/inter.jpeg';
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Play } from 'lucide-react'
import { GoogleGenerativeAI } from "@google/generative-ai"
import { Navigate } from 'react-router-dom';

// Note: In a production environment, the API key should be kept secret and not exposed in client-side code.
const genAI = new GoogleGenerativeAI('AIzaSyBRqRIkLoQX2MAdQ-AvPo_fPOXBxKni3a0')

export default function Interview() {
  const [resume, setResume] = useState(null)
  const [role, setRole] = useState('')
  const [company, setCompany] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [skills, setSkills] = useState('')
  const [questions, setQuestions] = useState([])
  const [feedback, setFeedback] = useState([])
  const [answers, setAnswers] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const videoRef = useRef(null)

  useEffect(() => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream
          }
        })
        .catch(err => {
          setError("Error accessing the camera.")
          console.error("Error accessing the camera:", err)
        })
    }
  }, [])

  const handleFileUpload = (event) => {
    if (event.target.files) {
      setResume(event.target.files[0])
    }
  }

  const handleAnswerChange = (index, value) => {
    setAnswers(prevAnswers => {
      const newAnswers = [...prevAnswers]
      newAnswers[index] = value
      return newAnswers
    })
  }

  const playQuestion = (question) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(question)
      speechSynthesis.speak(utterance)
    } else {
      setError("Speech synthesis is not supported on this browser.")
    }
  }

  const processQuestions = (responseText) => {
    const questionsAndAnswers = responseText.split('\n')
    const processedQuestions = questionsAndAnswers.slice(0, 5).map(q => ({ question: q.trim() }))

    const processedAnswers = questionsAndAnswers.slice(6,11).map(a => a.trim())
    console.log(processedQuestions)
    
    console.log(processedAnswers)

    setQuestions(processedQuestions)
    setAnswers(Array(processedQuestions.length).fill(''))
    
    // Update feedback for each question
    setQuestions(prevQuestions => 
      prevQuestions.map((q, index) => ({
        ...q,
        feedback: processedAnswers[index] || ''
      }))
      
    )
  }
  const handleFetchQuestions = async () => {
    if (!role || !company || !jobDescription || !skills) {
      setError("Please fill in all fields before generating questions.")
      return
    }

    setIsLoading(true)
    setError(null)

    const prompt = `
      You are an interviewer creating structured interview questions for a mock interview with a candidate.
      
      The candidate details are as follows:
      - Resume: ${resume?.name || 'N/A'} (convert to text if necessary)
      - Role: ${role}
      - Company: ${company}
      - Job Description: ${jobDescription}
      - Skills: ${skills}
     

      Format the questions as follows:

      Question Number : Question 
      Keep 5 questions and first write all the questions 
      One question should be in one line and give a line gap for the next question
      You have to write five questions like that
      Then, provide the best possible answers to each question in a separate numbered list:

      Answer to that Question Number : Answer
      Answer or give the best possible solution to every question in one line itself that has been generated and For every answer Go to the next line 
      Give only one best possible key answer to one question 

      *Do not use any special symbols like #, , or hashtags in the response.

      Please ensure the questions and feedback are aligned with the candidate's background, role, and the company's requirements. Only output the questions and feedback in the exact format above, without additional text or explanations.
    `

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-pro" })
      const result = await model.generateContent(prompt)
      const response = await result.response
      const text = response.text()

      if (text) {
        processQuestions(text)
      } else {
        throw new Error("Invalid response format. Expected a string.")
      }
    } catch (error) {
      console.error("Error asking question:", error)
      setError("Failed to get an answer from the AI.")
    } finally {
      setIsLoading(false)
    }
  }

 

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Mock Interview App</h1>
      
      <div className="grid grid-cols-2 gap-4 mb-4">
        <Card>
          <CardContent className="p-4">
            <video ref={videoRef} autoPlay muted className="w-full h-48 bg-gray-200" />
            <p className="text-center mt-2">You</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="w-full h-48 bg-gray-200">
              <img src={interviewerImage} alt="Interviewer" className="w-full h-full object-cover fit" />

            </div>
            <p className="text-center mt-2">Interviewer</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <Input type="file" onChange={handleFileUpload} className="mb-2" />
          <Input placeholder="Role" value={role} onChange={(e) => setRole(e.target.value)} className="mb-2" />
          <Input placeholder="Company" value={company} onChange={(e) => setCompany(e.target.value)} className="mb-2" />
        </div>
        <div>
          <Textarea placeholder="Job Description" value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} className="mb-2" />
          <Input placeholder="Skills" value={skills} onChange={(e) => setSkills(e.target.value)} className="mb-2" />
        </div>
      </div>

      <Button onClick={handleFetchQuestions} className="mb-4" disabled={isLoading}>
        {isLoading ? "Generating Questions..." : "Start Interview"}
      </Button>

      {error && <p className="text-red-500 mb-4">{error}</p>}

      <Tabs defaultValue="question" className="w-full">
        {/* Creating tabs  */}
        <TabsList>
          <TabsTrigger value="question">Question</TabsTrigger>
          <TabsTrigger value="answer">Answer</TabsTrigger>
        </TabsList>

        <TabsContent value="question">
          {questions.map((q, index) => (
            <Card key={index} className="mb-4">
              <CardContent className="p-4">
                <p className="font-semibold black-600">{q.question}</p>

                <Button onClick={() => playQuestion(q.question)} className="mt-2">
                  <Play className="mr-2 h-4 w-4" /> Play Question

                </Button>
                <Textarea
                  placeholder="Type your answer here..."
                  value={answers[index]}
                  onChange={(e) => handleAnswerChange(index, e.target.value)}
                  className="mt-2"
                />
              </CardContent>
            </Card>
          ))}
        </TabsContent>
        <TabsContent value="answer">
          {questions.map((q, index) => (
            <Card key={index} className="mb-4">
              <CardContent className="p-4">
                <p className="font-semibold"> {q.question}</p>
                {/* <p className="mt-2"><strong>Your Answer:</strong> {answers[index]}</p> */}
                <p className="mt-2"><strong>{q.feedback}</strong> </p>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}