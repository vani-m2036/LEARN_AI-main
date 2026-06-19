
import { useState } from 'react'
import React from 'react'
import {FaMapMarker} from 'react-icons/fa'
import { Link } from 'react-router-dom'
import Markdown from 'react-markdown';

import job from '../jobs.json'
import JobsPage from '../Pages/JobsPage'



const JobListing = ({job}) => {
  const [ShowFullDescription,SetShowFullDescription] = useState(false);

  let description = job.description;

  if(!ShowFullDescription){
    description = description.substring(0,80) + '...'
  }
  return (

    <>
       <div className="bg-white rounded-xl shadow-md relative">
                <div className="p-4">
                  <div className="mb-6">
                    <div className="text-gray-600 my-2">{job.type}</div>
                    <h3 className="text-xl font-bold"> <Markdown>{job.title}</Markdown> </h3>
                  </div>

                  <div className="mb-5">
                    <Markdown>{description}</Markdown>

                  </div>

                  <button onClick={() => SetShowFullDescription(!ShowFullDescription)}
  className='text-black-600 mb-5 hover:text-black-600'>
  {ShowFullDescription ? 'Less' : 'More'}
</button>

                  {/* <h3 className="text-indigo-500 mb-2">{job.salary}</h3> */}

                  <div className="border border-gray-100 mb-5"></div>

                  <div className="flex flex-col lg:flex-row justify-between mb-4">
                 

                    <Link

                      to={`/jobs/${job.id}`}
                      
                      className="h-[36px] bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-lg text-center text-sm"
                    >
                      Read More
                    </Link>
                  </div>
                </div>
              </div>
    </>
  )
}

export default JobListing


