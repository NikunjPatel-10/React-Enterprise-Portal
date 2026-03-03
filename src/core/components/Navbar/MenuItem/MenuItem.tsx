import React, {
  useRef,
  useState,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from 'react';
import './MenuItem.css';
import { ArrowRight, ArrowRightColored } from '../../../../shared/utilities/assets/shared.assets';

interface MenuItemProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  isActive: boolean;
  isParentActive?: boolean;
  onMenuClick: () => void;
  hasChildren?: boolean;
  level?: number;
  url?: string;
  isSubMenu?: boolean;
}

const MenuItem = forwardRef<HTMLDivElement, MenuItemProps>(({
  title,
  description,
  icon,
  isActive,
  onMenuClick,
  hasChildren = false,
  level = 0,
  isParentActive = false,
  isSubMenu = false,
}, ref) => {
  const [isHovered, setIsHovered] = useState(false);
  const [descriptionVisible, setDescriptionVisible] = useState(false);
  const internalRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => internalRef.current!);

  useEffect(() => {
    const desc = internalRef.current?.querySelector('.menu-description') as HTMLDivElement;
    if (!desc) return;

    if (isHovered || isActive || isParentActive) {
      setDescriptionVisible(true);
      desc.style.maxHeight = desc.scrollHeight + 'px';
      desc.style.opacity = '1';
    } else {
      setDescriptionVisible(false);
      desc.style.maxHeight = '0px';
      desc.style.opacity = '0';
    }
  }, [isHovered, isActive, isParentActive]);

  const getStateClass = () => {
    if (isActive || (isSubMenu && isHovered)) return 'menu-item active';
    if (description !== "" && isHovered) return 'menu-item description';
    if (isHovered) return 'menu-item hover';
    if (isParentActive) return 'menu-item parent-active';
    return 'menu-item default';
  };

  const getWrapperStateClass = () => {
    const baseClass = isSubMenu ? 'item submenu' : 'item';
    if (isActive || (isSubMenu && isHovered)  ) return `${baseClass} active`;
    if (description !== "" && isHovered) return `${baseClass} description`;
    if (isHovered) return `${baseClass} hover`;
    if (isParentActive) return `${baseClass} parent-active`;
    return `${baseClass} default`;
  };

  return (
    <div ref={internalRef} className={getWrapperStateClass()}>
      <div
        className={getStateClass()}
        style={{ paddingLeft: `${level * 16}px` }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={onMenuClick}
      >
        <div className="menu-left">
          <div className="menu-icon">{icon}</div>
          <div className="menu-text">
            <div className="menu-title">{title}</div>
           {!isParentActive && <div
              className="menu-description"
              style={{
                overflow: 'hidden',
                maxHeight: descriptionVisible ? `${internalRef.current?.querySelector('.menu-description')?.scrollHeight}px` : '0px',
                opacity: descriptionVisible ? '1' : '0',
                transition: 'max-height 0.3s ease-in-out, opacity 0.3s ease-in-out',
              }}
            >
              {description}
            </div>}
          </div>
        </div>
        {hasChildren && (
          isActive ? (
            <img src={ArrowRight} height={24} alt="Arrow Right" />
          ) : (
            <img src={ArrowRightColored} height={24} alt="Arrow Right Colored" />
          )
        )}
      </div>
    </div>
  );
});

export default MenuItem;