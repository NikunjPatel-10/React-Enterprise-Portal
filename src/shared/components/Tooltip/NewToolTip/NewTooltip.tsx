import React from 'react'
import './NewTooltip.css'

interface NewTooltipProps {
  content: React.ReactNode | string[] // allow array of strings too
  position?: string
  children: React.ReactNode
  offsetBottom?: number
}

const NewTooltip: React.FC<NewTooltipProps> = ({ content, position = 'top', children, offsetBottom }) => {
  const renderContent = () => {
    if (Array.isArray(content)) {
      return (
        <ul className="newTooltip-list">
          {content.map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ul>
      )
    }
    return content
  }

  return (
    <span className="newTooltip-wrapper">
      {children}
      <span className={`newTooltip-box ${position}`} style={{ top: offsetBottom }}>
        {renderContent()}
      </span>
        <span className={`newTooltip-arrow ${position}`} />
    </span>
  )
}

export default NewTooltip
