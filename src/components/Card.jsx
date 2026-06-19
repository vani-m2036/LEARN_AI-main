
import React from 'react'

const Card = ({ children, bg = 'bg-indigo-400' }) => {


    return (
      <div className={[bg, 'p-6', 'rounded-lg', 'shadow-md'].join(' ')}>
        {children}
      </div>
    )
  }

export default Card


