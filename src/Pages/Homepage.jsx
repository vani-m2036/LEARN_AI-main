import React from 'react'
import Hero from '../components/Hero'
import HomeCards from '../components/HomeCards'
import JobListing from '../components/JobListing'
import JobListings from '../components/JobListings'
import ViewAllJobs from '../components/ViewAllJobs'

const Homepage = () => {
  return (
    <>
     <Hero/>
     <HomeCards/>
     <JobListings isHome = {true}/>

     <ViewAllJobs/>
     
    </>
  )
}

export default Homepage
