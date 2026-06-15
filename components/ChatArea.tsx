import { Video, Volume2, FileText, FileSearch, MoreHorizontal, Settings, Smile, ThumbsUp, AtSign, Type, Scissors, ImagePlus, Plus, Maximize2, Minimize2, Send, Bold, Italic, Strikethrough, List, ListOrdered, Indent, Link, AlignLeft, Code, MoreVertical, MapPin, Camera, Menu, X, Circle, CheckCircle2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { AudioMessage } from './AudioMessage';
import { ImagePreview } from './ImagePreview';
import { MessageContextMenu } from './MessageContextMenu';
import { MultiSelectActionBar } from './MultiSelectActionBar';

const initialMessages = [
  {
    id: 1,
    type: 'system',
    content: '该群联网连接人员清楚，保准请妥善保存密资料',
    link: '解决方案',
    time: '11月25日 18:00',
  },
  {
    id: 2,
    sender: '陈佩星（佩星）',
    avatar: '😷',
    content: '',
    image: 'https://images.unsplash.com/photo-1728556564688-39e3d50bd60a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY3JlZW5zaG90JTIwY29tcHV0ZXIlMjBpbnRlcmZhY2V8ZW58MXx8fHwxNzYzMDkyNDc5fDA&ixlib=rb-4.1.0&q=80&w=1080',
    time: '11月12日 16:35',
  },
  {
    id: 3,
    type: 'time',
    time: '11月12日 16:58',
  },
  {
    id: 4,
    sender: '陈佩星（佩星）',
    avatar: '😷',
    badge: '忙碌中',
    content: '',
    audio: {
      duration: 1, // 1秒 - 最短宽度 180px
    },
    time: '',
  },
  {
    id: 5,
    sender: '陈佩星（佩星）',
    avatar: '😷',
    badge: '忙碌中',
    content: '',
    audio: {
      duration: 10, // 10秒
    },
    time: '',
  },
  {
    id: 6,
    type: 'time',
    time: '11月12日 17:17',
  },
  {
    id: 7,
    sender: '陈佩星（佩星）',
    avatar: '😷',
    badge: '忙碌中',
    content: '',
    audio: {
      duration: 60, // 1分钟 - 最长宽度 320px
    },
    time: '',
  },
  {
    id: 8,
    sender: '陈佩星（佩星）',
    avatar: '😷',
    badge: '忙碌中',
    content: '',
    audio: {
      duration: 140, // 2分20秒 - 超过60秒，宽度为 320px
    },
    time: '',
  },
  {
    id: 9,
    type: 'time',
    time: '11月12日 18:12',
  },
  {
    id: 10,
    type: 'time',
    time: '11月14日 16:59',
  },
  {
    id: 11,
    sender: '我',
    avatar: '星2',
    isSelf: true,
    content: '',
    audio: {
      duration: 66, // 1:06
    },
    time: '',
  },
  {
    id: 12,
    sender: '我',
    avatar: '星2',
    isSelf: true,
    content: '',
    audio: {
      duration: 30, // 0:30
    },
    time: '',
  },
  {
    id: 13,
    sender: '我',
    avatar: '星2',
    isSelf: true,
    content: '',
    audio: {
      duration: 132, // 2:12
    },
    time: '',
  },
  {
    id: 14,
    type: 'time',
    time: '11月14日 16:59',
  },
  {
    id: 15,
    sender: '陈佩星（佩星）',
    avatar: '😷',
    content: '',
    card: {
      title: '加入钉钉会议',
      description: '钉钉视频会议，稳定、清晰、安全、流畅的视频会...',
      url: 'meeting.dingtalk.com',
      icon: '📹'
    },
    time: '',
  },
  {
    id: 16,
    type: 'time',
    time: '11月14日 17:53',
  },
  {
    id: 17,
    sender: '陈佩星（佩星）',
    avatar: '😷',
    content: '',
    card: {
      title: '钉钉客户端首页设计',
      description: 'Created with Figma',
      url: 'fzzy-golf--3362046.figma.site',
      icon: '🎨'
    },
    time: '',
  },
];

// Icon tooltip component
function IconWithTooltip({ icon: Icon, label }: { icon: any; label: string }) {
  const [showTooltip, setShowTooltip] = useState(false);
  
  return (
    <div 
      className="relative"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <Icon className="w-5 h-5 text-gray-400 cursor-pointer hover:text-gray-600" />
      {showTooltip && (
        <div className="absolute top-full mt-1 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-50">
          {label}
        </div>
      )}
    </div>
  );
}

// Sender name component with hover effect
function SenderName({ name }: { name: string }) {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <span
      className="relative cursor-pointer message-bubble-content"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <span 
        className={`transition-colors max-w-[150px] overflow-hidden text-ellipsis whitespace-nowrap inline-block align-baseline ${isHovered ? 'text-blue-500' : 'text-gray-400'}`}
        style={{ fontSize: '12px', lineHeight: '1' }}
      >
        {name}
        {isHovered && <span className="ml-0.5">@</span>}
      </span>
      {isHovered && (
        <div className="absolute left-0 top-full mt-1 bg-gray-800 text-white px-2 py-1 rounded whitespace-nowrap z-50" style={{ fontSize: '12px' }}>
          {name}
        </div>
      )}
    </span>
  );
}

interface ChatAreaProps {
  isMultiSelectMode: boolean;
  setIsMultiSelectMode: (value: boolean) => void;
  selectedMessages: number[];
  setSelectedMessages: (messages: number[]) => void;
}

export function ChatArea({ isMultiSelectMode, setIsMultiSelectMode, selectedMessages, setSelectedMessages }: ChatAreaProps) {
  const [messages, setMessages] = useState(initialMessages);
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputHeight, setInputHeight] = useState(120); // Default collapsed height
  const [isDragging, setIsDragging] = useState(false);
  const [previewImage, setPreviewImage] = useState<{ src: string; senderName: string; senderAvatar: string } | null>(null);
  const dragStartY = useRef(0);
  const dragStartHeight = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const heightBeforeExpand = useRef(120); // Save height before expanding
  const [showLikeMenu, setShowLikeMenu] = useState(false);
  const [showScreenshotMenu, setShowScreenshotMenu] = useState(false);
  const [showSendMenu, setShowSendMenu] = useState(false);
  const [likeHovered, setLikeHovered] = useState(false);
  const [screenshotHovered, setScreenshotHovered] = useState(false);
  const [sendHovered, setSendHovered] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [pastedImages, setPastedImages] = useState<Array<{ id: string; url: string; width: number; height: number }>>([]);
  const likeMenuTimerRef = useRef<NodeJS.Timeout | null>(null);
  const screenshotMenuTimerRef = useRef<NodeJS.Timeout | null>(null);
  const sendMenuTimerRef = useRef<NodeJS.Timeout | null>(null);
  const contentEditableRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; messageId: number } | null>(null);
  
  // Rectangle selection states
  const [isSelecting, setIsSelecting] = useState(false);
  const [hasStartedDragging, setHasStartedDragging] = useState(false);
  const [selectionStart, setSelectionStart] = useState<{ x: number; y: number } | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<{ x: number; y: number } | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const DRAG_THRESHOLD = 5; // Minimum pixels to move before starting selection

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isExpanded) return; // Don't allow dragging in expanded mode
    setIsDragging(true);
    dragStartY.current = e.clientY;
    dragStartHeight.current = inputHeight;
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || isExpanded) return;
      
      const deltaY = dragStartY.current - e.clientY; // Inverted: dragging up = positive
      const newHeight = Math.max(120, dragStartHeight.current + deltaY);
      
      // Calculate max height (window height - header height - gaps)
      const maxHeight = window.innerHeight - 54 - 12; // 54px from top, 12px from bottom
      setInputHeight(Math.min(newHeight, maxHeight));
    };

    const handleMouseUp = () => {
      if (!isDragging) return;
      setIsDragging(false);
      
      // Auto-expand if height > 455px
      if (inputHeight > 455) {
        heightBeforeExpand.current = inputHeight;
        setIsExpanded(true);
        setInputHeight(120); // Reset to default
      }
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, inputHeight, isExpanded]);

  // Handle paste event for images
  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.indexOf('image') !== -1) {
        e.preventDefault();
        const file = item.getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            const imageUrl = event.target?.result as string;
            const img = new Image();
            img.onload = () => {
              const newImage = {
                id: Date.now().toString() + Math.random(),
                url: imageUrl,
                width: img.width,
                height: img.height
              };
              
              // Insert image directly into contentEditable
              if (contentEditableRef.current) {
                const { width, height } = getImageDisplaySize(img.width, img.height);
                const imgElement = document.createElement('img');
                imgElement.src = imageUrl;
                imgElement.className = 'rounded-lg inline-block align-bottom';
                imgElement.style.width = `${width}px`;
                imgElement.style.height = `${height}px`;
                imgElement.style.marginRight = '4px';
                imgElement.style.marginBottom = '4px';
                imgElement.contentEditable = 'false';
                imgElement.dataset.imageId = newImage.id;
                
                const selection = window.getSelection();
                if (selection && selection.rangeCount > 0) {
                  const range = selection.getRangeAt(0);
                  range.insertNode(imgElement);
                  range.collapse(false);
                } else {
                  contentEditableRef.current.appendChild(imgElement);
                }
              }
              
              setPastedImages(prev => [...prev, newImage]);
            };
            img.src = imageUrl;
          };
          reader.readAsDataURL(file);
        }
      }
    }
  };

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    if (!contentEditableRef.current) return;
    
    // Get text content excluding images
    const clone = contentEditableRef.current.cloneNode(true) as HTMLElement;
    const images = clone.querySelectorAll('img');
    images.forEach(img => img.remove());
    const text = clone.textContent || '';
    setInputValue(text);
    
    // Update pastedImages based on what's actually in the DOM
    const currentImages = contentEditableRef.current.querySelectorAll('img');
    const imageIds = Array.from(currentImages).map(img => (img as HTMLElement).dataset.imageId).filter(Boolean);
    setPastedImages(prev => prev.filter(img => imageIds.includes(img.id)));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    // Allow natural backspace to delete images in contentEditable
    // No special handling needed as contentEditable handles it
  };

  const getImageDisplaySize = (width: number, height: number) => {
    const maxWidth = 200;
    const maxHeight = 150;
    
    const aspectRatio = width / height;
    
    let displayWidth = width;
    let displayHeight = height;
    
    if (displayWidth > maxWidth) {
      displayWidth = maxWidth;
      displayHeight = displayWidth / aspectRatio;
    }
    
    if (displayHeight > maxHeight) {
      displayHeight = maxHeight;
      displayWidth = displayHeight * aspectRatio;
    }
    
    return { width: displayWidth, height: displayHeight };
  };

  const toggleExpand = () => {
    if (!isExpanded) {
      // Expanding: save current height and reset to default
      heightBeforeExpand.current = inputHeight;
      setInputHeight(120);
      setIsExpanded(true);
    } else {
      // Collapsing: restore previous height
      setInputHeight(heightBeforeExpand.current);
      setIsExpanded(false);
    }
  };

  // Handle like menu with delay
  const handleLikeMenuEnter = () => {
    if (likeMenuTimerRef.current) {
      clearTimeout(likeMenuTimerRef.current);
    }
    setShowLikeMenu(true);
  };

  const handleLikeMenuLeave = () => {
    likeMenuTimerRef.current = setTimeout(() => {
      setShowLikeMenu(false);
    }, 1000);
  };

  // Handle screenshot menu with delay
  const handleScreenshotMenuEnter = () => {
    if (screenshotMenuTimerRef.current) {
      clearTimeout(screenshotMenuTimerRef.current);
    }
    setShowScreenshotMenu(true);
  };

  const handleScreenshotMenuLeave = () => {
    screenshotMenuTimerRef.current = setTimeout(() => {
      setShowScreenshotMenu(false);
    }, 1000);
  };

  // Handle send menu with delay
  const handleSendMenuEnter = () => {
    if (sendMenuTimerRef.current) {
      clearTimeout(sendMenuTimerRef.current);
    }
    setShowSendMenu(true);
  };

  const handleSendMenuLeave = () => {
    sendMenuTimerRef.current = setTimeout(() => {
      setShowSendMenu(false);
    }, 1000);
  };

  // Scroll to bottom when new messages are added
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle right-click on message
  const handleContextMenu = (e: React.MouseEvent, messageId: number) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      messageId
    });
  };

  // Handle message selection toggle
  const toggleMessageSelection = (messageId: number) => {
    if (selectedMessages.includes(messageId)) {
      setSelectedMessages(selectedMessages.filter(id => id !== messageId));
    } else {
      setSelectedMessages([...selectedMessages, messageId]);
    }
  };

  // Handle exit multi-select mode
  const handleExitMultiSelect = () => {
    setIsMultiSelectMode(false);
    setSelectedMessages([]);
  };

  // Handle send message
  const handleSend = () => {
    if (!inputValue && pastedImages.length === 0) return;

    const now = new Date();
    const timeString = `${now.getMonth() + 1}月${now.getDate()}日 ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    // Add time separator if needed
    const lastMessage = messages[messages.length - 1];
    const newMessages = [...messages];
    
    // Add time separator
    newMessages.push({
      id: Date.now(),
      type: 'time',
      time: timeString,
    });

    // Add text message if there's text content
    if (inputValue.trim()) {
      newMessages.push({
        id: Date.now() + 1,
        sender: '我',
        avatar: '星2',
        isSelf: true,
        content: inputValue.trim(),
        time: '',
      });
    }

    // Add image messages
    pastedImages.forEach((img, index) => {
      newMessages.push({
        id: Date.now() + 2 + index,
        sender: '我',
        avatar: '星2',
        isSelf: true,
        content: '',
        image: img.url,
        time: '',
      });
    });

    setMessages(newMessages);

    // Clear input
    if (contentEditableRef.current) {
      contentEditableRef.current.innerHTML = '';
    }
    setInputValue('');
    setPastedImages([]);
  };

  // Calculate all selectable message IDs below the divider line (exclude system and time messages)
  const getBelowDividerMessageIds = () => {
    const messageElements = document.querySelectorAll('[data-message-id]');
    const dividerTop = 145; // Header (50px) + spacing (95px)
    const belowDividerIds: number[] = [];
    
    messageElements.forEach((element) => {
      const rect = element.getBoundingClientRect();
      const messageId = parseInt(element.getAttribute('data-message-id') || '0');
      const message = messages.find((msg: any) => msg.id === messageId);
      
      // Only include selectable messages (not system or time) that are below the divider
      if (message && message.type !== 'system' && message.type !== 'time' && rect.top > dividerTop) {
        belowDividerIds.push(messageId);
      }
    });
    
    return belowDividerIds;
  };
  
  // Calculate all selectable message IDs below divider
  const belowDividerMessageIds = getBelowDividerMessageIds();
  
  // Check if all messages below divider are selected
  const areAllBelowDividerMessagesSelected = belowDividerMessageIds.length > 0 && 
    belowDividerMessageIds.every((id: number) => selectedMessages.includes(id));
  
  // Toggle select all messages below divider
  const handleToggleSelectAll = () => {
    const currentBelowDividerIds = getBelowDividerMessageIds();
    
    if (areAllBelowDividerMessagesSelected) {
      // Clear all selections (both above and below divider)
      setSelectedMessages([]);
    } else {
      // Clear all previous selections and select only messages below divider
      setSelectedMessages(currentBelowDividerIds);
    }
  };

  // Rectangle selection handlers
  const handleSelectionMouseDown = (e: React.MouseEvent) => {
    // Only start selection on blank areas (not on actual content)
    const target = e.target as HTMLElement;
    
    // List of interactive elements that should prevent rectangle selection
    const preventSelectionElements = [
      'BUTTON',
      'INPUT', 
      'TEXTAREA',
      'A',
      'IMG',
      'svg',
      'path',
      'circle',
      'rect',
      'line',
      'polyline',
      'polygon'
    ];
    
    // Check if the target itself is an interactive element
    if (preventSelectionElements.includes(target.tagName)) {
      return;
    }
    
    // Check if target is contenteditable
    if (target.isContentEditable || target.closest('[contenteditable]')) {
      return;
    }
    
    // Check if clicking inside message content bubbles (white or blue backgrounds)
    // But allow clicking on the message row container itself (which has the gray background when selected)
    const isInMessageBubble = target.closest('.message-bubble-content');
    if (isInMessageBubble) {
      return;
    }
    
    e.preventDefault();
    // Start tracking but don't show selection box yet
    setIsSelecting(true);
    setHasStartedDragging(false);
    setSelectionStart({ x: e.clientX, y: e.clientY });
    setSelectionEnd({ x: e.clientX, y: e.clientY });
  };

  const handleSelectionMouseMove = (e: React.MouseEvent) => {
    if (!isSelecting || !selectionStart) return;
    
    const deltaX = Math.abs(e.clientX - selectionStart.x);
    const deltaY = Math.abs(e.clientY - selectionStart.y);
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    // Only start showing selection box if dragged beyond threshold
    if (distance > DRAG_THRESHOLD) {
      setHasStartedDragging(true);
    }
    
    setSelectionEnd({ x: e.clientX, y: e.clientY });
  };

  // Add global mouse up listener for rectangle selection
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (!isSelecting || !selectionStart || !selectionEnd) {
        setIsSelecting(false);
        setHasStartedDragging(false);
        setSelectionStart(null);
        setSelectionEnd(null);
        return;
      }

      // Only trigger multi-select if user actually dragged (not just clicked)
      if (!hasStartedDragging) {
        setIsSelecting(false);
        setHasStartedDragging(false);
        setSelectionStart(null);
        setSelectionEnd(null);
        return;
      }

      // Calculate selection rectangle
      const rect = {
        left: Math.min(selectionStart.x, selectionEnd.x),
        right: Math.max(selectionStart.x, selectionEnd.x),
        top: Math.min(selectionStart.y, selectionEnd.y),
        bottom: Math.max(selectionStart.y, selectionEnd.y),
      };

      // Find messages that intersect with the selection rectangle
      const messageElements = document.querySelectorAll('[data-message-id]');
      const selectedIds: number[] = [];

      messageElements.forEach((element) => {
        const messageRect = element.getBoundingClientRect();
        const messageId = parseInt(element.getAttribute('data-message-id') || '0');
        const message = messages.find((msg: any) => msg.id === messageId);

        // Check if message is selectable (not system or time)
        if (message && message.type !== 'system' && message.type !== 'time') {
          // Check if rectangles intersect
          const intersects = !(
            messageRect.right < rect.left ||
            messageRect.left > rect.right ||
            messageRect.bottom < rect.top ||
            messageRect.top > rect.bottom
          );

          if (intersects) {
            selectedIds.push(messageId);
          }
        }
      });

      // If any messages were selected, enter multi-select mode
      if (selectedIds.length > 0) {
        setIsMultiSelectMode(true);
        setSelectedMessages(selectedIds);
      }

      // Reset selection state
      setIsSelecting(false);
      setHasStartedDragging(false);
      setSelectionStart(null);
      setSelectionEnd(null);
    };

    document.addEventListener('mouseup', handleGlobalMouseUp);
    return () => {
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isSelecting, hasStartedDragging, selectionStart, selectionEnd, messages, setIsMultiSelectMode, setSelectedMessages]);

  return (
    <>
      <div className="flex-1 flex flex-col bg-[#F5F7FB] ml-[3px] mb-1 mr-1 rounded-tl-lg rounded-tr-lg rounded-bl-lg rounded-br-lg overflow-hidden relative">
        {/* Header */}
        <div className="h-[50px] pl-[10px] flex items-center justify-between bg-[#F5F7FB] relative flex-shrink-0" style={{ paddingRight: '16px' }}>
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="w-9 h-9 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center text-white flex-shrink-0">
            <div className="grid grid-cols-2 gap-[2px]">
              <div className="w-[7px] h-[7px] bg-white rounded-sm"></div>
              <div className="w-[7px] h-[7px] bg-white rounded-sm"></div>
              <div className="w-[7px] h-[7px] bg-white rounded-sm"></div>
              <div className="w-[7px] h-[7px] bg-white rounded-sm"></div>
            </div>
          </div>
          
          {/* Title and subtitle */}
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-gray-900 text-[14px]" style={{ fontWeight: 600 }}>人事部</span>
              <span className="text-[10px] border px-1.5 py-0.5 rounded-xl border-blue-400 text-blue-600 flex-shrink-0 h-[15px] flex items-center">内部群</span>
              <span className="text-[10px] border px-1.5 py-0.5 rounded-xl border-blue-400 text-blue-600 flex-shrink-0 h-[15px] flex items-center">部门</span>
            </div>
            <div className="flex items-center text-xs text-gray-400 mt-0.5">
              <span>归属于</span>
              <span className="ml-[2px]">福建建投集团上海办事处</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <IconWithTooltip icon={Video} label="视频会议" />
          <IconWithTooltip icon={Volume2} label="群公告" />
          <IconWithTooltip icon={FileSearch} label="聊天记录和文件" />
          <IconWithTooltip icon={MoreHorizontal} label="更多" />
          <IconWithTooltip icon={Settings} label="群设置" />
        </div>
        
        {/* Divider */}
        <div className="absolute bottom-0 left-[10px] h-[1px] bg-gray-200" style={{ right: '16px' }}></div>
      </div>

      {/* Select All Button with Divider - Fixed position, only visible in multi-select mode */}
      {isMultiSelectMode && (
        <div className="absolute left-[3px] right-[1px] pointer-events-none z-10" style={{ top: '145px' }}>
          {/* Divider Line */}
          <div className="absolute bg-gray-200 h-[1px]" style={{ left: '13px', right: '17px' }}></div>
          {/* Button - aligned to avatar left (42px from left) */}
          <button
            onClick={handleToggleSelectAll}
            className="px-3 py-1 bg-white border border-gray-300 rounded-full text-blue-500 hover:bg-gray-50 transition-colors relative pointer-events-auto shadow-sm"
            style={{ fontSize: '12px', marginLeft: '42px', transform: 'translateY(-50%)' }}
          >
            {areAllBelowDividerMessagesSelected ? '取消选择以下消息' : '选择以下消息'}
          </button>
        </div>
      )}

      {/* Messages */}
      <div 
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto pl-[10px] py-4 bg-[#F5F7FB]"
        style={{ 
          paddingRight: '16px',
          paddingBottom: isExpanded ? '16px' : `${inputHeight + 70}px` 
        }}
        onMouseDown={handleSelectionMouseDown}
        onMouseMove={handleSelectionMouseMove}
      >
        <div className="space-y-4">
          {messages.map((message: any, index: number) => {
            if (message.type === 'system') {
              return (
                <div key={message.id} className="flex flex-col items-center gap-2">
                  <div className="text-xs text-gray-400">{message.time}</div>
                  <div className="bg-white rounded px-4 py-2 text-xs text-gray-500 shadow-sm">
                    {message.content}{' '}
                    {message.link && (
                      <span className="text-blue-500 cursor-pointer hover:underline">
                        {message.link}
                      </span>
                    )}
                  </div>
                </div>
              );
            }

            if (message.type === 'time') {
              return (
                <div key={message.id} className="flex justify-center">
                  <div className="text-xs text-gray-400">{message.time}</div>
                </div>
              );
            }

            // Check if message is from current user (self)
            if (message.isSelf) {
              const isSelected = selectedMessages.includes(message.id);
              const prevMessage = index > 0 ? messages[index - 1] : null;
              const isPrevSelected = prevMessage && selectedMessages.includes(prevMessage.id) && prevMessage.type !== 'system' && prevMessage.type !== 'time';
              
              // Use negative margin to eliminate gap, and add equivalent padding to maintain content position
              const marginTop = isSelected && isPrevSelected ? '-16px' : '0px';
              const paddingTop = isSelected && isPrevSelected ? '24px' : '8px'; // 8px base + 16px to compensate margin
              
              return (
                <div 
                  key={message.id}
                  data-message-id={message.id}
                  className={`flex gap-3 items-start ${isSelected ? 'bg-[#DCDEE3]' : ''} -mx-[10px] px-[10px] ${isMultiSelectMode ? 'cursor-pointer' : ''}`} 
                  style={{ 
                    marginRight: '-16px', 
                    paddingRight: '16px',
                    marginTop: marginTop,
                    paddingTop: paddingTop,
                    paddingBottom: '8px'
                  }}
                  onClick={(e) => {
                    if (isMultiSelectMode && e.currentTarget === e.target) {
                      toggleMessageSelection(message.id);
                    }
                  }}
                >
                  {/* Selection Circle - Always on the left, vertically centered */}
                  {isMultiSelectMode && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMessageSelection(message.id);
                      }}
                      className="self-center flex-shrink-0"
                    >
                      {isSelected ? (
                        <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      ) : (
                        <Circle className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                  )}
                  
                  <div className="flex-1 flex gap-3 justify-end items-start" onClick={(e) => {
                    if (isMultiSelectMode) {
                      toggleMessageSelection(message.id);
                    }
                  }}>
                    <div className="flex flex-col items-end">
                      <div 
                        className="inline-block"
                        onContextMenu={(e) => handleContextMenu(e, message.id)}
                        onClick={(e) => {
                          // Prevent row click when clicking on image
                          if (message.image) {
                            e.stopPropagation();
                          }
                        }}
                      >
                        {message.content && (
                          <div className="rounded-lg px-3 py-2 shadow-sm message-bubble-content" style={{ backgroundColor: '#C3D7F7' }}>
                            <div className="text-sm mb-2">{message.content}</div>
                          </div>
                        )}
                        {message.image && (
                          <div 
                            className="rounded-lg overflow-hidden shadow-sm cursor-pointer hover:opacity-90 transition-opacity message-bubble-content"
                            style={{ maxWidth: '400px' }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewImage({ 
                                src: message.image, 
                                senderName: message.sender,
                                senderAvatar: message.avatar 
                              });
                            }}
                          >
                            <img 
                              src={message.image} 
                              alt="Shared content" 
                              className="w-full h-auto"
                            />
                          </div>
                        )}
                        {message.audio && (
                          <div className="message-bubble-content">
                            <AudioMessage duration={message.audio.duration} variant="self" />
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="w-9 h-9 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0 message-bubble-content" style={{ fontSize: '12px' }}>
                      {message.avatar}
                    </div>
                  </div>
                </div>
              );
            }

            const isSelected = selectedMessages.includes(message.id);
            const prevMessage = index > 0 ? messages[index - 1] : null;
            const isPrevSelected = prevMessage && selectedMessages.includes(prevMessage.id) && prevMessage.type !== 'system' && prevMessage.type !== 'time';
            
            // Use negative margin to eliminate gap, and add equivalent padding to maintain content position
            const marginTop = isSelected && isPrevSelected ? '-16px' : '0px';
            const paddingTop = isSelected && isPrevSelected ? '24px' : '8px'; // 8px base + 16px to compensate margin
            
            return (
              <div 
                key={message.id}
                data-message-id={message.id}
                className={`flex gap-3 items-start ${isSelected ? 'bg-[#DCDEE3]' : ''} -mx-[10px] px-[10px] ${isMultiSelectMode ? 'cursor-pointer' : ''}`} 
                style={{ 
                  marginRight: '-16px', 
                  paddingRight: '16px',
                  marginTop: marginTop,
                  paddingTop: paddingTop,
                  paddingBottom: '8px'
                }}
                onClick={(e) => {
                  if (isMultiSelectMode && e.currentTarget === e.target) {
                    toggleMessageSelection(message.id);
                  }
                }}
              >
                {/* Selection Circle - Always on the left, vertically centered */}
                {isMultiSelectMode && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMessageSelection(message.id);
                    }}
                    className="self-center flex-shrink-0"
                  >
                    {isSelected ? (
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    ) : (
                      <Circle className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                )}
                
                <div className="w-9 h-9 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0 text-lg message-bubble-content" onClick={(e) => {
                  if (isMultiSelectMode) {
                    toggleMessageSelection(message.id);
                  }
                }}>
                  {message.avatar}
                </div>
                <div className="flex-1" onClick={(e) => {
                  if (isMultiSelectMode) {
                    toggleMessageSelection(message.id);
                  }
                }}>
                  <div className="flex items-center gap-2 mb-1" style={{ lineHeight: '1' }}>
                    <SenderName name={message.sender} />
                    {message.badge && (
                      <span className="text-gray-400 inline-flex items-center" style={{ fontSize: '12px', lineHeight: '1' }}>
                        <span className="inline-block" style={{ lineHeight: '1' }}>😷</span>
                        <span className="ml-1">{message.badge}</span>
                      </span>
                    )}
                    {message.time && (
                      <span className="text-gray-400" style={{ fontSize: '12px', lineHeight: '1' }}>{message.time}</span>
                    )}
                  </div>
                  <div 
                    className="inline-block"
                    onContextMenu={(e) => handleContextMenu(e, message.id)}
                    onClick={(e) => {
                      // Prevent row click when clicking on image
                      if (message.image) {
                        e.stopPropagation();
                      }
                    }}
                  >
                    {message.content && (
                      <div className="bg-white rounded-lg px-3 py-2 shadow-sm message-bubble-content">
                        <div className="text-sm mb-2">{message.content}</div>
                        {message.attachment && (
                          <div className="bg-[#F0F9FF] border border-blue-200 rounded p-3 flex items-center gap-2 mt-2">
                            <div className="w-10 h-10 bg-green-500 rounded flex items-center justify-center">
                              <FileText className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex-1">
                              <div className="text-sm">{message.attachment.title}</div>
                            </div>
                            <button className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center">
                              →
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                    {message.image && (
                      <div 
                        className="rounded-lg overflow-hidden shadow-sm cursor-pointer hover:opacity-90 transition-opacity message-bubble-content"
                        style={{ maxWidth: '400px' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewImage({ 
                            src: message.image, 
                            senderName: message.sender,
                            senderAvatar: message.avatar 
                          });
                        }}
                      >
                        <img 
                          src={message.image} 
                          alt="Shared content" 
                          className="w-full h-auto"
                        />
                      </div>
                    )}
                    {message.audio && (
                      <div className="message-bubble-content">
                        <AudioMessage duration={message.audio.duration} />
                      </div>
                    )}
                    {message.card && (
                      <div className="bg-white rounded-lg p-3 shadow-sm message-bubble-content" style={{ maxWidth: '320px' }}>
                        <div className="flex items-start gap-3">
                          <div className="flex-1">
                            <div className="text-sm mb-1" style={{ fontWeight: 500 }}>{message.card.title}</div>
                            <div className="text-xs text-gray-400 mb-2">{message.card.description}</div>
                            <div className="flex items-center gap-1">
                              <span className="text-xs text-gray-400">{message.card.url}</span>
                              <button className="w-4 h-4 flex items-center justify-center">
                                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                  <path d="M10 10H2V2" stroke="#9CA3AF" strokeWidth="1" strokeLinecap="round" />
                                </svg>
                              </button>
                            </div>
                          </div>
                          <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0 text-2xl">
                            {message.card.icon}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Parent Container with Background - Contains shortcut buttons, input box, and keyboard hints */}
      <div 
        className="absolute flex flex-col"
        style={{ 
          left: '10px',
          right: '16px',
          bottom: '0px',
          top: isExpanded ? '66px' : 'auto',
          backgroundColor: '#F5F7FB',
          paddingTop: '8px',
          paddingBottom: '12px',
          height: isExpanded ? 'auto' : `${inputHeight + 36 + 18 + 12}px`,
          transition: isDragging ? 'none' : 'height 0.3s ease, top 0.3s ease',
          zIndex: 10
        }}
      >
        {/* Floating Action Buttons - Above Input Box */}
        <div 
          className="flex items-center gap-2 flex-shrink-0"
          style={{ 
            marginBottom: '8px',
            paddingLeft: '0px',
            zIndex: 20
          }}
        >
          {/* 群签到 */}
          <button className="bg-white hover:bg-gray-100 rounded-full px-3 h-[26px] flex items-center gap-1.5 transition-colors">
            <MapPin className="w-3.5 h-3.5 text-orange-500" />
            <span className="text-xs text-gray-700">群签到</span>
          </button>
          
          {/* 水印拍照 */}
          <button className="bg-white hover:bg-gray-100 rounded-full px-3 h-[26px] flex items-center gap-1.5 transition-colors">
            <Camera className="w-3.5 h-3.5 text-green-500" />
            <span className="text-xs text-gray-700">水印拍照</span>
          </button>
          
          {/* 三横线菜单 */}
          <button className="bg-white hover:bg-gray-100 rounded-full w-[26px] h-[26px] flex items-center justify-center transition-colors">
            <Menu className="w-3.5 h-3.5 text-gray-500" />
          </button>
        </div>

        {/* Input Area - Floating Box with border */}
        <div 
          ref={containerRef}
          className="bg-white rounded-lg flex flex-col"
          style={{ 
            height: isExpanded ? 'auto' : `${inputHeight}px`,
            flex: isExpanded ? '1 1 0' : '0 0 auto',
            transition: isDragging ? 'none' : 'height 0.3s ease',
            cursor: isDragging ? 'ns-resize' : 'auto',
            border: '1px solid #e5e7eb',
            position: 'relative',
            minHeight: isExpanded ? 0 : 'auto'
          }}
        >
        {/* Drag Handle - Only visible when not expanded - invisible but functional */}
        {!isExpanded && (
          <div 
            className="absolute top-0 left-0 right-0 h-3 flex items-center justify-center cursor-ns-resize z-10"
            onMouseDown={handleMouseDown}
          >
          </div>
        )}

        {/* Rich Text Toolbar - Only visible when expanded */}
        {isExpanded && (
          <div className="px-3 py-2 border-b border-gray-200 flex items-center gap-3 flex-shrink-0">
            <button className="text-sm text-gray-600 hover:text-gray-800 flex items-center gap-1">
              正文 <MoreVertical className="w-3 h-3 rotate-90" />
            </button>
            <div className="w-px h-4 bg-gray-300"></div>
            <button className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded">
              <Bold className="w-4 h-4" />
            </button>
            <button className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded">
              <Type className="w-4 h-4" />
            </button>
            <button className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded">
              <Italic className="w-4 h-4" />
            </button>
            <button className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded">
              <Strikethrough className="w-4 h-4" />
            </button>
            <div className="w-px h-4 bg-gray-300"></div>
            <button className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded">
              <List className="w-4 h-4" />
            </button>
            <button className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded">
              <ListOrdered className="w-4 h-4" />
            </button>
            <button className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded">
              <Indent className="w-4 h-4" />
            </button>
            <button className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded">
              <Indent className="w-4 h-4 rotate-180" />
            </button>
            <div className="w-px h-4 bg-gray-300"></div>
            <button className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded">
              <Link className="w-4 h-4" />
            </button>
            <button className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded">
              <AlignLeft className="w-4 h-4" />
            </button>
            <button className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded">
              <Code className="w-4 h-4" />
            </button>
            <button className="w-6 h-6 flex items-center justify-center text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded">
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Input Area */}
        <div 
          className="flex-1 rounded-t-lg bg-white overflow-y-auto cursor-text"
          onClick={() => contentEditableRef.current?.focus()}
        >
          <div
            ref={contentEditableRef}
            contentEditable
            suppressContentEditableWarning
            onPaste={handlePaste}
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            className="w-full h-full outline-none text-sm bg-white box-border"
            style={{ 
              paddingTop: '10px', 
              paddingLeft: '15px', 
              paddingRight: '12px', 
              paddingBottom: '8px',
              margin: '0',
              lineHeight: '1.4',
              minHeight: '100%',
              whiteSpace: 'pre-wrap',
              wordWrap: 'break-word'
            }}
            data-placeholder={inputValue === '' && pastedImages.length === 0 ? '请输入消息' : ''}
          />
        </div>

        {/* Bottom Toolbar */}
        <div className="px-3 pb-2 pt-2 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            {/* Emoji */}
            <button className="text-gray-400 hover:bg-gray-100 rounded w-7 h-7 flex items-center justify-center transition-colors">
              <Smile className="w-4 h-4" />
            </button>
            
            {/* Like with dropdown */}
            <div 
              className="flex items-center relative"
              onMouseEnter={() => {
                setLikeHovered(true);
                handleLikeMenuEnter();
              }}
              onMouseLeave={() => {
                setLikeHovered(false);
                handleLikeMenuLeave();
              }}
            >
              <button 
                className={`text-gray-400 rounded h-7 flex items-center justify-center transition-colors ${likeHovered ? 'bg-gray-100' : ''}`}
                style={{ width: '22px' }}
              >
                <ThumbsUp className="w-4 h-4" />
              </button>
              <button 
                className={`text-gray-400 rounded w-3 h-7 flex items-center justify-center transition-colors ${likeHovered ? 'bg-gray-200' : ''}`}
              >
                <svg width="8" height="8" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2 3L4 5L6 3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              
              {/* Like Menu */}
              {showLikeMenu && (
                <div 
                  className="absolute bottom-full mb-2 left-0 bg-white rounded-xl shadow-lg p-3 flex items-center gap-3 transition-opacity duration-300"
                  onMouseEnter={handleLikeMenuEnter}
                  onMouseLeave={handleLikeMenuLeave}
                  style={{ minWidth: '180px', zIndex: 50 }}
                >
                  <button className="hover:scale-110 transition-transform">
                    <div className="text-3xl">👍</div>
                  </button>
                  <button className="hover:scale-110 transition-transform">
                    <div className="text-4xl">👍</div>
                  </button>
                  <button className="hover:scale-110 transition-transform">
                    <div className="text-5xl">👍</div>
                  </button>
                </div>
              )}
            </div>
            
            {/* @ Mention */}
            <button className="text-gray-400 hover:bg-gray-100 rounded w-7 h-7 flex items-center justify-center transition-colors">
              <AtSign className="w-4 h-4" />
            </button>
            
            {/* Text */}
            <button className="text-gray-400 hover:bg-gray-100 rounded w-7 h-7 flex items-center justify-center transition-colors">
              <Type className="w-4 h-4" />
            </button>
            
            {/* Screenshot with dropdown */}
            <div 
              className="flex items-center relative"
              onMouseEnter={() => {
                setScreenshotHovered(true);
                handleScreenshotMenuEnter();
              }}
              onMouseLeave={() => {
                setScreenshotHovered(false);
                handleScreenshotMenuLeave();
              }}
            >
              <button 
                className={`text-gray-400 rounded h-7 flex items-center justify-center transition-colors ${screenshotHovered ? 'bg-gray-100' : ''}`}
                style={{ width: '22px' }}
              >
                <Scissors className="w-4 h-4" />
              </button>
              <button 
                className={`text-gray-400 rounded w-3 h-7 flex items-center justify-center transition-colors ${screenshotHovered ? 'bg-gray-200' : ''}`}
              >
                <svg width="8" height="8" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2 3L4 5L6 3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              
              {/* Screenshot Menu */}
              {showScreenshotMenu && (
                <div 
                  className="absolute bottom-full mb-2 left-0 bg-white rounded-xl shadow-lg py-2 transition-opacity duration-300"
                  onMouseEnter={handleScreenshotMenuEnter}
                  onMouseLeave={handleScreenshotMenuLeave}
                  style={{ minWidth: '160px', zIndex: 50 }}
                >
                  <div className="px-3 py-1.5 text-xs text-gray-400">截图</div>
                  
                  <button className="w-full px-3 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-gray-600">
                      <rect x="3" y="3" width="10" height="10" stroke="currentColor" strokeWidth="1.5" rx="1"/>
                    </svg>
                    <span>文字识别</span>
                  </button>
                  
                  <button className="w-full px-3 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-gray-600">
                      <path d="M8 3L13 8L8 13M3 8H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>滚动截图</span>
                  </button>
                  
                  <button className="w-full px-3 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-gray-600">
                      <circle cx="8" cy="8" r="5" stroke="currentColor" strokeWidth="1.5"/>
                      <circle cx="8" cy="8" r="2" fill="currentColor"/>
                    </svg>
                    <span>录屏</span>
                  </button>
                  
                  <button className="w-full px-3 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-gray-600">
                      <path d="M3 5L8 3L13 5M3 5V11L8 13M3 5L8 7M13 5V11L8 13M13 5L8 7M8 7V13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>截图</span>
                  </button>
                  
                  <div className="border-t border-gray-200 mt-1 pt-1">
                    <button className="w-full px-3 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-blue-500">
                        <rect x="4" y="4" width="8" height="8" stroke="currentColor" strokeWidth="1.5" rx="1"/>
                        <path d="M6 4V3C6 2.44772 6.44772 2 7 2H9C9.55228 2 10 2.44772 10 3V4" stroke="currentColor" strokeWidth="1.5"/>
                      </svg>
                      <span>隐藏钉钉窗口</span>
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="ml-auto text-blue-500">
                        <path d="M3 9L9 3M9 3H4M9 3V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            {/* Image */}
            <button className="text-gray-400 hover:bg-gray-100 rounded w-7 h-7 flex items-center justify-center transition-colors">
              <ImagePlus className="w-4 h-4" />
            </button>
            
            {/* Plus */}
            <button className="text-gray-400 hover:bg-gray-100 rounded w-7 h-7 flex items-center justify-center transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          
          {/* Right side with expand and send button */}
          <div className="flex items-center gap-2">
            <button 
              className="text-gray-400 hover:text-gray-600 flex items-center justify-center"
              onClick={toggleExpand}
            >
              {isExpanded ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4 10L8 6L12 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </button>
            
            {/* Send Button */}
            <div 
              className="relative"
              onMouseEnter={() => {
                if (inputValue || pastedImages.length > 0) {
                  setSendHovered(true);
                }
              }}
              onMouseLeave={() => {
                setSendHovered(false);
              }}
            >
              <div 
                className={`flex items-center rounded-full overflow-hidden transition-colors ${
                  inputValue || pastedImages.length > 0
                    ? 'bg-blue-500 cursor-pointer' 
                    : 'bg-gray-100 cursor-default'
                }`}
                style={{ height: '32px', width: '70px' }}
              >
                <div 
                  className={`text-center ${
                    inputValue || pastedImages.length > 0 ? 'text-white' : 'text-gray-400'
                  }`}
                  style={{ fontSize: '12px', width: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  onClick={handleSend}
                >
                  发送
                </div>
                <div 
                  className={`flex items-center justify-center ${
                    inputValue || pastedImages.length > 0 ? 'border-l border-white/30' : 'border-l border-gray-300'
                  }`}
                  style={{ width: '1px', height: '12px', flexShrink: 0 }}
                />
                <button
                  className={`h-full flex items-center justify-center ${
                    inputValue || pastedImages.length > 0 ? 'hover:bg-blue-600' : ''
                  }`}
                  style={{ width: '19px', flexShrink: 0 }}
                  onClick={() => {
                    if (inputValue || pastedImages.length > 0) {
                      handleSendMenuEnter();
                    }
                  }}
                  disabled={!inputValue && pastedImages.length === 0}
                >
                  <svg 
                    width="10" 
                    height="10" 
                    viewBox="0 0 10 10" 
                    fill={inputValue ? 'white' : '#D1D5DB'} 
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M5 7L2 3H8L5 7Z" />
                  </svg>
                </button>
              </div>
              
              {/* Send Menu */}
              {showSendMenu && (inputValue || pastedImages.length > 0) && (
                <div 
                  className="absolute bottom-full mb-2 right-0 bg-white rounded-xl shadow-lg py-2 transition-opacity duration-300"
                  onMouseEnter={handleSendMenuEnter}
                  onMouseLeave={handleSendMenuLeave}
                  style={{ minWidth: '160px', zIndex: 50 }}
                >
                  <button className="w-full px-3 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-gray-600">
                      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5"/>
                      <path d="M8 5V8L10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    <span>设为定时</span>
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="ml-auto text-gray-400">
                      <path d="M4 3L8 6L4 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                  
                  <button className="w-full px-3 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-gray-600">
                      <path d="M8 3C9.5 3 11 4 11 6C11 7 10.5 8 10 8.5L11 11H5L6 8.5C5.5 8 5 7 5 6C5 4 6.5 3 8 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <line x1="6" y1="11" x2="10" y2="11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      <line x1="4" y1="5" x2="6" y2="7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    <span>设为静音</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

        {/* Keyboard Shortcut Hint - Below the input box */}
        <div 
          className="text-gray-400 flex items-center gap-1 flex-shrink-0"
          style={{
            justifyContent: 'flex-end',
            fontSize: '10px',
            marginTop: '8px',
            height: '10px'
          }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-gray-400">
            <path d="M9 3V8H4M9 8L4 8" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.6"/>
            <path d="M4 8L2 8" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.6"/>
          </svg>
          <span>发送</span>
          <span className="mx-0.5">/</span>
          <span>⌘</span>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-gray-400">
            <path d="M9 3V8H4M9 8L4 8" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.6"/>
            <path d="M4 8L2 8" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.6"/>
          </svg>
          <span>换行</span>
        </div>

        {/* Multi-select Action Bar */}
        {isMultiSelectMode && (
          <MultiSelectActionBar 
            inputHeight={inputHeight}
            onClose={handleExitMultiSelect}
          />
        )}
      </div>
      </div>

      {/* Image Preview Modal */}
      {previewImage && (
        <ImagePreview 
          src={previewImage.src} 
          senderName={previewImage.senderName}
          senderAvatar={previewImage.senderAvatar}
          alt="Preview" 
          onClose={() => setPreviewImage(null)} 
        />
      )}

      {/* Rectangle Selection Overlay - Only show when dragging beyond threshold */}
      {isSelecting && hasStartedDragging && selectionStart && selectionEnd && (
        <div
          className="fixed pointer-events-none z-50"
          style={{
            left: Math.min(selectionStart.x, selectionEnd.x),
            top: Math.min(selectionStart.y, selectionEnd.y),
            width: Math.abs(selectionEnd.x - selectionStart.x),
            height: Math.abs(selectionEnd.y - selectionStart.y),
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            border: '1px solid rgba(59, 130, 246, 0.4)',
          }}
        />
      )}

      {/* Context Menu */}
      {contextMenu && (
        <MessageContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          messageId={contextMenu.messageId}
          onClose={() => setContextMenu(null)}
          onMultiSelect={(messageId) => {
            setIsMultiSelectMode(true);
            setSelectedMessages([messageId]);
          }}
        />
      )}
    </>
  );
}
