import {
  Route,
  createBrowserRouter,
  createRoutesFromElements,
  RouterProvider
} from 'react-router-dom';
import React from 'react';
import Homepage from './Pages/Homepage';
import MainLayout from './Layouts/MainLayout';
import JobsPage from './Pages/JobsPage';
import NotFoundPage from './Pages/NotFoundPage';
import JobPage, { jobLoader } from './Pages/JobPage';
import AddJobpage from './Pages/AddJobpage';
import Interview from './Pages/Interview';
import pdfToText from 'react-pdftotext';
import MCQPracticeApp from './Pages/MCQPracticeApp';
import Markdown from 'react-markdown';
import CoinsContext from './Pages/CoinsContext';
import Navbar from './components/Navbar';
import {CoinProvider} from './Pages/CoinsContext'

const App = () => {



 
  
  // Function to add a new job
  const addJob = async (newJob) => {
    try {
      // Strip the markdown syntax from the job description
      const strippedDescription = stripMarkdown(newJob.description);
  
      // Create a new job object with the sanitized description
      const sanitizedJob = {
        ...newJob,
        description: strippedDescription,  // Update description with sanitized version
      };
  
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(sanitizedJob), // Send the sanitized job data to the server
      });
  
      if (!res.ok) {
        throw new Error(`Failed to add job: ${res.statusText}`);
      }
  
      // Parse JSON response and return the job data
      const data = await res.json();
  
      return data; // This includes title and sanitized description
    } catch (error) {
      console.error('Error adding job:', error);
      return { error: error.message };
    }
  };
  
  

  // Function to delete a job by ID
  const deleteJob = async (id) => {
    try {
      const res = await fetch(`/api/jobs/${id}`, {
        method: 'DELETE'
      });

      if (!res.ok) {
        throw new Error(`Failed to delete job: ${res.statusText}`);
      }

      const data = await res.json();
      return data; // Return the response data if needed
    } catch (error) {
      console.error('Error deleting job:', error);
      return { error: error.message };
    }
  };

  const router = createBrowserRouter(
    createRoutesFromElements(
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Homepage />} />
        <Route path="/jobs" element={<JobsPage />} />
        <Route path="/add-job" element={<AddJobpage addJobSubmit={addJob} />} />
        <Route path="/practice" element={<MCQPracticeApp />} />
        <Route path="/Interview" element={<Interview />} /> 
        <Route path="/Coins" element={<CoinsContext />} /> 

        <Route path="*" element={<NotFoundPage />} />

        <Route path="/jobs/:id" element={<JobPage deleteJob={deleteJob} />} loader={jobLoader} /> {/* Use imported JobPage component */}
      </Route>
    )
  );

  return (
    <CoinProvider>
       <RouterProvider router={router} />
    </CoinProvider>
   
  );
};

export default App;

// import DownsampledChart from "../src/sample";
// export default function Page() {
//   return <DownsampledChart />;
// }







































