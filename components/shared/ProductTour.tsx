import { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';

export interface TourStep {
  target: string; // CSS Selector
  title: string;
  content: string;
  highlightWidth?: number;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  buttonText?: string;
  buttonWidth?: number;
}

interface ProductTourProps {
  steps: TourStep[];
  isOpen: boolean;
  onClose: () => void;
  storageKey?: string;
}

export function ProductTour({ steps, isOpen, onClose, storageKey }: ProductTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [highlightRect, setHighlightRect] = useState<DOMRect | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [arrowPosition, setArrowPosition] = useState({ top: 0, left: 0, placement: 'bottom' });
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen || currentStep >= steps.length) return;

    let cleanupStyle: (() => void) | undefined;

    const updatePosition = () => {
      const step = steps[currentStep];
      const targetElement = document.querySelector(step.target) as HTMLElement;
      
      if (targetElement) {
        const rect = targetElement.getBoundingClientRect();
        setHighlightRect(rect);

        // Bring target element to front
        const originalZIndex = targetElement.style.zIndex;
        const originalPosition = targetElement.style.position;
        const computedStyle = window.getComputedStyle(targetElement);
        
        targetElement.style.zIndex = '10005'; // Higher than mask(9999) and highlight(10000)
        if (computedStyle.position === 'static') {
          targetElement.style.position = 'relative';
        }

        cleanupStyle = () => {
          targetElement.style.zIndex = originalZIndex;
          targetElement.style.position = originalPosition;
        };

        // Calculate tooltip position
        const tooltipWidth = 228;
        const tooltipHeight = 140;
        const spacing = 12; 
        
        let top = 0;
        let left = 0;
        let placement = step.placement || 'bottom';

        switch (placement) {
          case 'bottom':
            top = rect.bottom + spacing;
            left = rect.left + rect.width / 2 - tooltipWidth / 2;
            break;
          case 'right':
            top = rect.top + rect.height / 2 - tooltipHeight / 2;
            left = rect.right + spacing;
            break;
          case 'top':
            top = rect.top - tooltipHeight - spacing;
            left = rect.left + rect.width / 2 - tooltipWidth / 2;
            break;
          case 'left':
            top = rect.top + rect.height / 2 - tooltipHeight / 2;
            left = rect.left - tooltipWidth - spacing;
            break;
        }

        // Clamp to viewport
        const padding = 20;
        const maxLeft = window.innerWidth - tooltipWidth - padding;
        const maxTop = window.innerHeight - tooltipHeight - padding;
        
        const clampedLeft = Math.max(padding, Math.min(left, maxLeft));
        const clampedTop = Math.max(padding, Math.min(top, maxTop));

        setTooltipPosition({ top: clampedTop, left: clampedLeft });

        // Calculate arrow position relative to tooltip
        let arrowTop = 0;
        let arrowLeft = 0;
        const arrowSize = 6; 

        if (placement === 'bottom') {
            arrowTop = -8; 
            const targetCenter = rect.left + rect.width / 2;
            arrowLeft = targetCenter - clampedLeft; 
        } else if (placement === 'top') {
            arrowTop = tooltipHeight; 
            const targetCenter = rect.left + rect.width / 2;
            arrowLeft = targetCenter - clampedLeft;
        } else if (placement === 'right') {
            arrowLeft = -8;
            const targetCenter = rect.top + rect.height / 2;
            arrowTop = targetCenter - clampedTop;
        } else if (placement === 'left') {
            arrowLeft = tooltipWidth;
            const targetCenter = rect.top + rect.height / 2;
            arrowTop = targetCenter - clampedTop;
        }

        const borderRadius = 6;
        if (placement === 'top' || placement === 'bottom') {
             arrowLeft = Math.max(borderRadius + arrowSize, Math.min(arrowLeft, tooltipWidth - borderRadius - arrowSize));
        } else {
             arrowTop = Math.max(borderRadius + arrowSize, Math.min(arrowTop, tooltipHeight - borderRadius - arrowSize));
        }

        setArrowPosition({ top: arrowTop, left: arrowLeft, placement });
      }
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      if (cleanupStyle) cleanupStyle();
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen, currentStep, steps]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleSkip = () => {
    handleComplete();
  };

  const handleComplete = () => {
    if (storageKey) {
      localStorage.setItem(storageKey, 'completed');
    }
    onClose();
  };

  if (!isOpen || currentStep >= steps.length) return null;

  const step = steps[currentStep];
  const highlightWidth = step.highlightWidth || (highlightRect?.width || 0);
  const highlightHeight = 32; 

  const isLastStep = currentStep === steps.length - 1;
  const buttonText = step.buttonText || (isLastStep ? '我知道了' : '下一步');
  
  const getArrowStyle = () => {
      const base = {
          position: 'absolute' as const,
          width: 0,
          height: 0,
          borderStyle: 'solid',
      };
      
      const color = 'white';

      switch(arrowPosition.placement) {
          case 'bottom': 
              return {
                  ...base,
                  top: '-8px',
                  left: arrowPosition.left,
                  marginLeft: '-8px',
                  borderWidth: '0 8px 8px 8px',
                  borderColor: `transparent transparent ${color} transparent`,
              };
          case 'top': 
              return {
                  ...base,
                  top: '100%',
                  left: arrowPosition.left,
                  marginLeft: '-8px',
                  borderWidth: '8px 8px 0 8px',
                  borderColor: `${color} transparent transparent transparent`,
              };
          case 'right': 
               return {
                  ...base,
                  top: arrowPosition.top,
                  left: '-8px',
                  marginTop: '-8px',
                  borderWidth: '8px 8px 8px 0',
                  borderColor: `transparent ${color} transparent transparent`,
               };
          case 'left': 
               return {
                  ...base,
                  top: arrowPosition.top,
                  left: '100%',
                  marginTop: '-8px',
                  borderWidth: '8px 0 8px 8px',
                  borderColor: `transparent transparent transparent ${color}`,
               };
          default: return base;
      }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999]" style={{ pointerEvents: 'none' }}>
      {/* Mask Layer */}
      <div 
        className="absolute inset-0 transition-opacity"
        style={{ 
          backgroundColor: '#999999',
          opacity: 0.50,
          pointerEvents: 'auto',
          top: '65px'
        }}
      />

      {/* Highlight Background */}
      {highlightRect && (
        <div
          className="absolute bg-white"
          style={{
            top: highlightRect.top + (highlightRect.height - highlightHeight) / 2,
            left: highlightRect.left + (highlightRect.width - highlightWidth) / 2,
            width: highlightWidth,
            height: highlightHeight,
            borderRadius: '6px',
            pointerEvents: 'none', 
            zIndex: 10000,
          }}
        />
      )}

      {/* Tooltip */}
      <div
        ref={tooltipRef}
        className="absolute flex flex-col"
        style={{
          top: tooltipPosition.top,
          left: tooltipPosition.left,
          width: '228px',
          height: '140px',
          zIndex: 10010,
          pointerEvents: 'auto',
          filter: 'drop-shadow(0 2px 8px rgba(0, 0, 0, 0.15))',
        }}
      >
        {/* Tooltip Body */}
        <div 
          className="bg-white rounded-md w-full h-full relative"
          style={{ borderRadius: '6px' }}
        >
            {/* Arrow Indicator inside the filter container so it casts a unified shadow */}
            <div style={getArrowStyle()} />

            {/* Content */}
            <div className="pt-4 px-4 pb-[10px] h-full flex flex-col relative z-10">
              <div className="text-base font-medium text-black mb-1 text-[17px]">
                {step.title}
              </div>

              <div className="text-gray-500 mb-4 flex-1 leading-relaxed text-[14px]">
                {step.content}
              </div>

              <div className={`flex items-center mt-auto ${isLastStep ? 'justify-center' : 'justify-between'}`}>
                {/* Step Counter / Skip */}
                {!isLastStep ? (
                  <button 
                    onClick={handleSkip}
                    className="text-xs text-gray-400 hover:text-gray-600 transition-colors text-[14px]"
                  >
                    跳过({currentStep + 1}/{steps.length})
                  </button>
                ) : (
                  <div />
                )}

                {/* Action Button */}
                <button
                  onClick={handleNext}
                  className="text-xs text-white rounded transition-colors flex items-center justify-center font-medium"
                  style={{ 
                    backgroundColor: '#1677ff', 
                    height: isLastStep ? '32px' : '28px',
                    width: isLastStep ? '208px' : 'auto',
                    padding: isLastStep ? '0' : '0 12px',
                    minWidth: isLastStep ? 'auto' : '60px',
                  }}
                >
                  {buttonText}
                </button>
              </div>
            </div>
        </div>
      </div>
    </div>,
    document.body
  );
}