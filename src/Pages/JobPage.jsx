import { useState, useEffect } from 'react';
import React from 'react';
import { useParams , useLoaderData, useNavigate } from 'react-router-dom';
import Spinner from '../components/Spinner';
import { FaArrowLeft } from 'react-icons/fa';
import Link from 'antd/es/typography/Link';
import Markdown from 'react-markdown';
import { HomeIcon } from 'lucide-react';
const JobPage = ({deleteJob}) => {
  const navigate = useNavigate();

  const { id } = useParams();
const job = useLoaderData();
  

const onDeleteClick = (jobID) => {
const confirm = window.confirm('Are you sure that you want to delete these notes ????')

if(!confirm)return;

deleteJob(jobID);

navigate('/jobs');
}
  

return (<>



    {/* <!-- Go Back --> */}
    <section>
      <div className="container m-auto py-6 px-6">
       <Link
       to="/view-all-jobs"



          className="text-indigo-500 hover:text-indigo-600 flex items-center"
        >

          <FaArrowLeft className='mr-2'/> Back to all Notes
       </Link>
          
       
      </div>
    </section>

    <section className="bg-indigo-50">
      <div className="container m-auto py-10 px-6">
        <div className="grid grid-cols-1 md:grid-cols-70/30 w-full gap-6">
          <main>
            <div
              className="bg-white p-6 rounded-lg shadow-md text-center md:text-left"
            >
              <div className="text-gray-500 mb-4">
              {job.type}
              </div>
              <h1 className="text-3xl font-bold mb-4">
                <Markdown>{job.title}</Markdown>
              </h1>

              <div
                className="text-gray-500 mb-4 flex align-middle justify-center md:justify-start"
              >
                <i
                  className="fa-solid fa-location-dot text-lg text-orange-700 mr-2"
                ></i>
               
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mt-6">
              <h3 className="text-indigo-800 text-lg font-bold mb-6">
                About: 
              </h3>

              <p className="mb-4">
              <Markdown>{job.description}</Markdown>

              </p>

      
            </div>
          </main>


          <aside>
         
            

      
            <div className="bg-white p-6 rounded-lg shadow-md mt-6">
              <h3 className="text-xl font-bold mb-6">Manage Notes</h3>
              
              <button onClick={()=> onDeleteClick(job.id)}
                className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-full w-full focus:outline-none focus:shadow-outline mt-4 block"
              >
                Delete Notes
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
</>);


};


const jobLoader = async ({params}) => {
const res = await fetch(`/api/jobs/${params.id}`);
const data = await res.json();
return data;


}
export {JobPage as default , jobLoader};


