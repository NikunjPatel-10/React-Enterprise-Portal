import React, { useRef, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import './Tabs.css';
import { useShortcutActions } from '../../utilities/functions/useShortcutAction';
import { ArrowRight, ArrowRightGray, ArrowRightV2, overflowIndicatorArrow } from '../../utilities/assets/shared.assets';

interface TabItem {
  label: string;
  active?: boolean;
}

interface TabsProps {
  tabs: TabItem[];
  onTabChange?: (label: string) => void;
  paramKey?: string;
  selectedLabel?: string;
}

const Tabs: React.FC<TabsProps> = ({
  tabs,
  paramKey,
  onTabChange,
  selectedLabel,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const tabsContainerRef = useRef<HTMLDivElement | null>(null);
  const [underlineStyle, setUnderlineStyle] = useState({ left: 0, width: 0 });
  const [showScrollArrow, setShowScrollArrow] = useState(false);

  const activeLabel =
    selectedLabel ||
    (paramKey
      ? searchParams.get(paramKey) || tabs[0].label
      : tabs.find(t => t.active)?.label || tabs[0].label);

  // ✅ Handle underline movement
  useEffect(() => {
    const activeIndex = tabs.findIndex(t => t.label === activeLabel);
    const activeTab = tabRefs.current[activeIndex];
    if (activeTab) {
      const { offsetLeft, offsetWidth } = activeTab;
      setUnderlineStyle({ left: offsetLeft, width: offsetWidth });
    }
  }, [activeLabel, tabs]);

  // ✅ Shortcut key to toggle between tabs
  useShortcutActions({
    t: () => {
      const currentIndex = tabs.findIndex(t => t.label === activeLabel);
      const nextIndex = (currentIndex + 1) % tabs.length;
      const nextTab = tabs[nextIndex];
      handleTabChange(nextTab.label);
    },
  });

  // ✅ Detect overflow
  useEffect(() => {
    const container = tabsContainerRef.current;
    if (!container) return;

    const checkOverflow = () => {
      const isOverflowing =
        container.scrollWidth > container.clientWidth + 5; // tolerance
      const atEnd =
        container.scrollLeft + container.clientWidth >=
        container.scrollWidth - 5;
      setShowScrollArrow(isOverflowing && !atEnd);
    };

    checkOverflow();
    container.addEventListener('scroll', checkOverflow);
    window.addEventListener('resize', checkOverflow);

    return () => {
      container.removeEventListener('scroll', checkOverflow);
      window.removeEventListener('resize', checkOverflow);
    };
  }, []);

  const handleTabChange = (label: string) => {
    if (onTabChange) onTabChange(label);

    if (paramKey) {
      searchParams.set(paramKey, label);
      setSearchParams(searchParams);
    }
  };

  const scrollRight = () => {
    const container = tabsContainerRef.current;
    if (container) {
      container.scrollTo({ left: container.scrollWidth - container.clientWidth, behavior: 'smooth' });
    }
  };

  return (
    <div className="tabs-wrapper">
      <div ref={tabsContainerRef} className="tabs">
        {tabs.map((tab, index) => (
          <a
            key={tab.label}
            href="#"
            ref={el => (tabRefs.current[index] = el)}
            className={`tab ${tab.label === activeLabel ? 'active' : ''}`}
            onClick={e => {
              e.preventDefault();
              handleTabChange(tab.label);          
            }}
            title="Tab Change ( Alt+V then N )"
          >
            {tab.label}
          </a>
        ))}
        
        {/* Underline for active tab */}
        <div
          className="tab-underline"
          style={{
            left: `${underlineStyle.left}px`,
            width: `${underlineStyle.width}px`,
          }}
        />
      </div>

      {/* Right scroll arrow */}
      {showScrollArrow && (
        <button type='button' className="scroll-arrow" onClick={scrollRight} title='Scroll to right'>
          <img height={20} width={20} src={overflowIndicatorArrow} alt="scroll" />
        </button>
      )}
    </div>
  );
};

export default Tabs;
