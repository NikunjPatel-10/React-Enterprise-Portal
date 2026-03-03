import React, { useState } from 'react'
import './IconButton.css'

interface IconButtonProps {
  defaultIcon: React.ReactNode
  activeIcon: React.ReactNode
  hoverBg?: string
  activeBg?: string
  onClick?: () => void
}

const IconButton: React.FC<IconButtonProps> = ({
  defaultIcon,
  activeIcon,
  hoverBg = '#ffffff',
  activeBg = 'var(--primary-color)',
  onClick,
}) => {
  const [isActive, setIsActive] = useState(false)
  const [isHover, setIsHover] = useState(false)

  const bgColor = isActive
    ? activeBg
    : isHover
    ? hoverBg
    : 'transparent'

  return (
    <button
      className="icon-button"
      onMouseDown={() => setIsActive(true)}
      onMouseUp={() => setIsActive(false)}
      onMouseEnter={() => setIsHover(true)}
      onMouseLeave={() => {
        setIsHover(false)
        setIsActive(false)
      }}
      onClick={onClick}
      style={{
        backgroundColor: bgColor,
      }}
    >
      <div className="icon-inner">
      {isActive ? activeIcon : defaultIcon}
      </div>
    </button>
  )
}

export default IconButton
