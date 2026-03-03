import React, {
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
} from 'react';
import './QuickAccessMenuItem.css';
import { QuickAccessMenuItemType } from '../QuickAccess';

export interface QuickAccessMenuItemProps {
  title: string;
  icon: React.ReactNode;
  isActive: boolean;
  isParentActive?: boolean;
  onQuickAccessMenuItemClick: () => void;
  hasChildren?: boolean;
  level?: number;
  children?: QuickAccessMenuItemType[];
  selectedSubMenu?:string
}

const QuickAccessMenuItem = forwardRef<HTMLDivElement, QuickAccessMenuItemProps>(({
  title,
  icon,
  isActive,
  onQuickAccessMenuItemClick,
  hasChildren = false,
  level = 0,
  isParentActive = false,
  children,
  selectedSubMenu,
}, ref) => {
  const [isHovered, setIsHovered] = useState(false);
  const [descriptionVisible, setDescriptionVisible] = useState(false);
  const internalRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => internalRef.current!);

//   useEffect(() => {
//     const desc = internalRef.current?.querySelector('.quickAccessMenuItem-description') as HTMLDivElement;
//     if (!desc) return;

//     if (isHovered || isActive) {
//       setDescriptionVisible(true);
//       desc.style.maxHeight = desc.scrollHeight + 'px';
//       desc.style.opacity = '1';
//     } else {
//       desc.style.maxHeight = '0px';
//       desc.style.opacity = '0';
//       setDescriptionVisible(false);
//     }
//   }, [isHovered, isActive]);

  const getStateClass = () => {
    if (isActive) return 'quickAccessMenuItem active';
    if (isHovered) return 'quickAccessMenuItem hover';
    if(isParentActive) return 'quickAccessMenuItem parent-active';
    return 'quickAccessMenuItem default';
  };

  return (
    <div
      ref={internalRef}
      className={getStateClass()}
      onClick={() => onQuickAccessMenuItemClick()}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ paddingLeft: `${level * 16}px` }}
    >
      <div className="quickAccessMenuItem-left">
{ hasChildren &&     <div className="quickAccessMenuItem-icon">{icon}</div>}
        <div className="quickAccessMenuItem-text">
          <div className="quickAccessMenuItem-title">{title}</div>
          <div
            className="quickAccessMenuItem-description"
          >

          {selectedSubMenu && selectedSubMenu }  
         { !selectedSubMenu  &&  children?.map((child) => child.title)}
          </div>
        </div>
      </div>

      {/* {hasChildren && (
        isActive
          ? <img src={ArrowRight}  height={24} />
          : <img src={ArrowRightColored} height={24} />
      )} */}
    </div>
  );
});

export default QuickAccessMenuItem;
