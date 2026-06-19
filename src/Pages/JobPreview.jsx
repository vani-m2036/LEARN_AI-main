import React from 'react';
import ReactMarkdown from 'react-markdown';

function JobPreview({ jobData }) {
    const { title, description } = jobData;
  
    return (
      <div className="bg-white p-4 border-t mt-4">
        <h2 className="text-xl font-semibold">Generated Notes</h2>
  
        {/* Render the Title */}
        <h3 className="text-lg font-semibold">{title}</h3>
  
        {/* Render the Description with ReactMarkdown to convert Markdown to HTML */}
        <div className="mt-4">
          <ReactMarkdown className="text-gray-700">{description || "No description available"}</ReactMarkdown>
          
        </div>
      </div>
    );
  }
  
  export default JobPreview;