import Card from './Card'
import React from 'react'
import { Link } from 'react-router-dom'
const HomeCards = () => {
  return (
    <>
      <section className="py-4">
      <div className="container-xl lg:container m-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-lg">
          <Card>
          <h2 className="text-2xl font-bold">Students</h2>
            <p className="mt-2 mb-4">
              Generative AI
            </p>

            <Link
              to="/jobs"

              className="inline-block bg-black text-white rounded-lg px-4 py-2 hover:bg-indigo-700"
            >
              Browse Notes

            </Link>
          </Card>

         <Card bg="bg-indigo-400">


         <h2 className="text-2xl font-bold">Generate notes</h2>

            <p className="mt-2 mb-4">
             Quiz/Interview/Summary
            </p>
            <Link
              to="/add-job"
              className="inline-block bg-black text-white rounded-lg px-4 py-2 hover:bg-indigo-700"

            >
              Add Notes
            </Link>
         </Card>
         
         <Card bg="bg-indigo-400">


         <h2 className="text-2xl font-bold">Interview</h2>

            <p className="mt-2 mb-4">
             Interview 
            </p>
            <Link
              to="/Interview"
              className="inline-block bg-black text-white rounded-lg px-4 py-2 hover:bg-indigo-700"

            >
             Interview

            </Link>
         </Card>
         
        </div>
      </div>
    </section>
    </>
  )
}

export default HomeCards

