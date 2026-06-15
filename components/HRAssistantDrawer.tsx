import { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, ThumbsUp, ThumbsDown, Send, Share2 } from 'lucide-react';
import avatarImage from 'figma:asset/ceac1b5d5857330a07a2cea0c30cd8cc29c9ff2b.png';
import privacyImage from 'figma:asset/ac2619e541a4f94389c1c2416fbb08d70a522e8e.png';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: string;
  thinkingProcess?: ThinkingStep[];
  showThinking?: boolean;
}

interface ThinkingStep {
  label: string;
  status: 'completed' | 'processing';
  content: string;
}

interface HRAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuestion?: string;
}

export function HRAssistantDrawer({ isOpen, onClose, initialQuestion }: HRAssistantDrawerProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<string>('');
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastQuestionRef = useRef<string | undefined>(undefined);

  // 模拟AI回答的内容
  const getAIResponse = (question: string): { content: string; thinkingProcess: ThinkingStep[] } => {
    const responses: { [key: string]: { content: string; thinkingProcess: ThinkingStep[] } } = {
      '如何设置班次时间?': {
        content: '要设置班次时间，您可以按照以下步骤操作：\n\n• **电脑端**：作为理员，请打开 **电脑端钉钉** > **工作台** > **考勤打卡** > **设置** > **全局设置** > **班次管理** > **新增/编辑已有班次**。在这里，您可以添加或编辑现有班次的打卡时间。\n\n• **手机端**：同样地，管理员可以打开 **手机端钉钉** > **工作台** > **考勤打卡** > **设置** > **全局设置** > **班次管理** > **新增班次**或点击已有班次的 **编辑**按钮来进行班次时间的调整。如果您需要进一步优化班次的其他设置，请确保在编辑时修改所有相关属性并修改其下的班次信息。\n\n如果您希望建立一步优化的的考勤管理系统，比如主题更灵活的排班机制、自定义更多的考勤规则等，建议参考了解增强版或是咨询顾问，以满足您实际的企业需求。',
        thinkingProcess: [
          { label: '分析问题', status: 'completed', content: '提炼用户问题为：加班如何扣除休息时间?' },
          { label: '找能路径', status: 'completed', content: '已经选择技能: 知识问答' },
          { label: '搜索资料', status: 'completed', content: '已搜索到1篇相关资料' },
          { label: '总结分', status: 'completed', content: '已完成分析，共计419字，预计阅读时间2～3分钟' }
        ]
      },
      '如何导出考勤报表?': {
        content: '导出考勤表的操步骤：\n\n• **电脑端**：打开钉钉工作台 > 考勤打卡 > 报表管理 > 选择报表类型和时间范围 > 点击导出按钮\n\n• **手机端**：打开钉钉 > 工作台 > 考勤打卡 > 统计 > 选择需要导出的报表 > 点击导出\n\n支持导出的报表类型包括：考勤月报、考勤日报、异常明细等。导出格式为Excel文件，方便您进行数据分析和存档。',
        thinkingProcess: [
          { label: '分析问题', status: 'completed', content: '提炼用户问题为：如何导出考勤报表?' },
          { label: '找能路径', status: 'completed', content: '已经选择技能: 知识问答' },
          { label: '搜索资料', status: 'completed', content: '已搜索到3篇相关资料' },
          { label: '总结分析', status: 'completed', content: '已完成分析，共计256字，预计阅读时间1～2分钟' }
        ]
      },
      '如何新增考勤组?': {
        content: '新增考勤组的详细步骤：\n\n• **电脑端**：管理员登录钉钉 > 工作台 > 考勤打卡 > 考勤组管理 > 新增考勤组 > 填写考勤组名称 > 选择参与人员 > 设置考勤规则 > 保存\n\n• **手机端**打开钉钉 > 工作台 > 考勤打卡 > 设置 > 考组管 > 新增考勤组 > 按照提示完成设置\n\n注意事项：\n- 每个员工只能加入一个考勤组\n- 可以固定班制或排班制\n- 支持设置打卡地点、打卡时间等规则',
        thinkingProcess: [
          { label: '分析问题', status: 'completed', content: '提炼用户问题为：如何新增考勤组?' },
          { label: '找能路径', status: 'completed', content: '已经选择技能: 知识问答' },
          { label: '搜索资料', status: 'completed', content: '已搜索到2篇相关资料' },
          { label: '总结分析', status: 'completed', content: '已完成分析，共计328字，预计阅读时间2分钟' }
        ]
      }
    };

    return responses[question] || {
      content: '感谢您的提问！关于"' + question + '"，我正在为您查找相关信息。如果您有具体的场景或需求，欢迎详细描述，我会为您提供更精准的帮助。',
      thinkingProcess: [
        { label: '分析问题', status: 'completed', content: '正在分析用户问题...' },
        { label: '找能路径', status: 'processing', content: '正在选择最佳解答路径...' }
      ]
    };
  };

  // 格式化时间为"今天 HH:MM"
  const formatSessionTime = () => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `今天 ${hours}:${minutes}`;
  };

  // 始化问题
  useEffect(() => {
    // 当侧边栏打开且有新问题时，添加问题和回答
    if (isOpen && initialQuestion && initialQuestion !== lastQuestionRef.current) {
      lastQuestionRef.current = initialQuestion;
      
      // 如果是新对话，设置会话开始时间
      if (messages.length === 0) {
        setSessionStartTime(formatSessionTime());
      }
      
      // 添加用户问题
      const userMessage: Message = {
        id: Date.now().toString(),
        type: 'user',
        content: initialQuestion,
        timestamp: ''
      };
      setMessages(prev => [...prev, userMessage]);

      // 模拟AI思考和回答
      setIsTyping(true);
      setTimeout(() => {
        const response = getAIResponse(initialQuestion);
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'assistant',
          content: response.content,
          timestamp: '',
          thinkingProcess: response.thinkingProcess,
          showThinking: false
        };
        setMessages(prev => [...prev, assistantMessage]);
        setIsTyping(false);
      }, 1500);
    }
  }, [isOpen, initialQuestion, messages.length]);

  // 发送消息
  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: formatSessionTime()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // 模拟AI回答
    setTimeout(() => {
      const response = getAIResponse(inputValue);
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: response.content,
        timestamp: formatSessionTime(),
        thinkingProcess: response.thinkingProcess,
        showThinking: false
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsTyping(false);
    }, 1500);
  };

  // 切换思考过程展开/收起
  const toggleThinking = (messageId: string) => {
    setMessages(prev =>
      prev.map(msg =>
        msg.id === messageId ? { ...msg, showThinking: !msg.showThinking } : msg
      )
    );
  };

  // 创建新对话
  const handleNewConversation = () => {
    setMessages([]);
    setInputValue('');
    setIsTyping(false);
    // 滚动到底部
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      inputRef.current?.focus();
    }, 100);
  };

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isOpen) return null;

  return (
    <>
      {/* 遮罩层 */}
      <div
        className="fixed inset-0 bg-black/20 z-[100]"
        onClick={onClose}
      />

      {/* 侧边栏 */}
      <div className="fixed right-0 top-0 h-full w-[475px] bg-white shadow-xl z-[101] flex flex-col">
        {/* 头部 */}
        <div className="flex flex-col items-center justify-center px-6 py-4 border-b border-gray-200 relative">
          <div className="flex items-center gap-2">
            <img src={avatarImage} alt="人事百事通" className="w-7 h-7 rounded-[10px]" />
            <span className="text-base font-medium text-[#262626] text-[15px]">人事百事通</span>
          </div>
          <button
            onClick={handleNewConversation}
            className="absolute right-6 top-1/2 -translate-y-1/2 p-2 hover:bg-gray-100 rounded transition-colors"
            title="创建新对话"
          >
            <svg className="w-5 h-5 text-gray-600" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
              <path d="M275.3024 810.496l-189.952 149.504V170.496v-2.048-2.048c0-0.7168 0.512-1.3824 0.512-2.048 0-0.6656 0.512-1.3824 0.512-2.048v-2.048c0-0.6656 1.024-1.3824 1.024-2.048 0-0.6656 0.512-1.3824 0.512-2.048 0-0.6656 0.512-1.3824 0.512-2.048 0-0.6656 1.024-0.9216 1.024-1.536s1.024-1.4336 1.024-2.048 1.024-1.4336 1.024-2.048 1.024-0.9728 1.024-1.536 1.024-1.024 1.024-1.536c0-0.512 1.536-1.536 1.536-2.048 0-0.512 1.536-1.024 1.536-1.536 0-0.512 1.024-1.536 1.024-1.536s1.024-1.024 1.536-1.024c0.512 0 1.024-1.536 1.536-1.536 0.512 0 1.4848-1.536 2.048-1.536 0.5632 0 0.9216-1.024 1.536-1.024 0.5632 0 1.4336-1.024 2.048-1.024s1.3824-1.024 2.048-1.024c0.6144 0 0.8704-1.024 1.536-1.024 0.6144 0 1.3824-0.512 2.048-0.512 0.6144 0 1.3824-0.512 2.048-0.512 0.6656 0 1.3312-1.024 2.048-1.024h2.048c0.6656 0 1.3312-0.512 2.048-0.512 0.6656 0 1.3312-0.512 2.048-0.512h776.704c0.6656 0 1.3312 0.512 2.048 0.512 0.6656 0 1.3312 0.512 2.048 0.512h2.048c0.6656 0 1.3824 1.024 2.048 1.024 0.6656 0 0.8704 0.512 1.536 0.512 0.6144 0 1.3824 0.512 2.048 0.512 0.6144 0 1.3824 1.024 2.048 1.024 0.6144 0 1.4336 1.024 2.048 1.024s0.9216 1.024 1.536 1.024c0.5632 0 1.4336 1.024 2.048 1.024 0.5632 0 0.9728 1.024 1.536 1.024 0.512 0 1.024 1.536 1.536 1.536 0.512 0 1.024 1.536 1.536 1.536 0.512 0 1.536 1.024 1.536 1.024s1.536 1.024 1.536 1.536c0 0.512 1.536 1.024 1.536 1.536 0 0.5632 1.536 0.9728 1.536 1.536s1.024 0.9216 1.024 1.536 1.024 1.4336 1.024 2.048 1.024 1.4336 1.024 2.048 0.512 0.8704 0.512 1.536c0 0.6656 1.024 1.3824 1.024 2.048 0 0.6656 0.512 1.3824 0.512 2.048 0 0.6656 0.512 1.3824 0.512 2.048 0 0.6656 0.512 1.3824 0.512 2.048 0 0.6656 0.512 1.3824 0.512 2.048v2.048c0 0.7168 0.512 1.3312 0.512 2.048V770.048c0 0.7168-0.512 1.3312-0.512 2.048v2.048c0 0.7168-0.512 1.3824-0.512 2.048 0 0.6656-0.512 1.3824-0.512 2.048 0 0.6656-0.512 1.3824-0.512 2.048 0 0.6656-0.512 1.3824-0.512 2.048 0 0.6656-0.512 1.3824-0.512 2.048s-1.024 0.9216-1.024 1.536-1.024 1.4336-1.024 2.048-1.024 0.9728-1.024 1.536-1.536 1.4848-1.536 2.048-1.024 1.024-1.024 1.536c0 0.512-1.536 1.024-1.536 1.536 0 0.512-1.536 1.536-1.536 1.536s-1.024 1.536-1.536 1.536c-0.512 0-1.024 1.024-1.536 1.024-0.512 0-1.024 1.536-1.536 1.536-0.5632 0-0.9728 1.024-1.536 1.024-0.6144 0-1.4848 1.024-2.048 1.024-0.6144 0-0.9216 1.024-1.536 1.024s-1.4336 1.024-2.048 1.024c-0.6656 0-1.4336 1.024-2.048 1.024-0.6656 0-1.3824 0.512-2.048 0.512-0.6656 0-0.8704 1.024-1.536 1.024-0.6656 0-1.3824 0.512-2.048 0.512-0.7168 0-1.3824 0.512-2.048 0.512h-2.048c-0.7168 0-1.3824 0.512-2.048 0.512H275.3024z m-29.184-84.992h607.232v-512H170.8544v570.88l75.264-58.88z m95.232-299.008h341.504V512h-341.504V426.496z" fill="currentColor"></path>
              <path d="M460.8 307.2h102.4v332.8H460.8z" fill="currentColor"></path>
            </svg>
          </button>
        </div>

        {/* 消息列表 */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 bg-[rgb(239,243,248)]">
          {/* 会话时间 - 仅在有消息时显示 */}
          {messages.length > 0 && sessionStartTime && (
            <div className="flex justify-center">
              <div className="inline-block px-3 py-1 bg-gray-100 text-gray-500 text-xs rounded">
                {sessionStartTime}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div key={message.id} className="space-y-2">
              {message.type === 'user' ? (
                // 用户消息
                <div className="flex justify-end">
                  <div className="max-w-[80%]">
                    <div className="bg-[#D2E1F9] text-[#262626] px-4 py-2 rounded-lg text-[14px]">
                      {message.content}
                    </div>
                  </div>
                </div>
              ) : (
                // AI消息
                <div className="space-y-3">
                  {/* AI回答卡片 - 白色背景，灰色边框 */}
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    {/* 思考过程 */}
                    {message.thinkingProcess && (
                      <div className="px-3 pt-3">
                        <button
                          onClick={() => toggleThinking(message.id)}
                          className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors rounded-lg border border-gray-200"
                        >
                          <div className="flex items-center gap-2">
                            {message.showThinking ? (
                              <ChevronUp className="w-4 h-4 text-gray-600" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-gray-600" />
                            )}
                            <span className="text-sm text-gray-700">思考过程</span>
                          </div>
                        </button>
                        
                        {message.showThinking && (
                          <div className="px-4 py-3 space-y-3 bg-gray-50 border-t border-gray-200 rounded-b-lg mt-0">
                            {message.thinkingProcess.map((step, idx) => (
                              <div key={idx} className="flex items-start gap-2">
                                <div className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${
                                  step.status === 'completed' ? 'bg-green-500' : 'bg-gray-300'
                                }`}>
                                  {step.status === 'completed' && (
                                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                  )}
                                </div>
                                <div className="flex-1">
                                  <div className="text-sm font-medium text-gray-700">{step.label}</div>
                                  {step.status === 'completed' && (
                                    <div className="text-xs text-gray-500 mt-1">{step.content}</div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* AI回答内容 */}
                    <div className="px-4 py-3">
                      <div className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                        {message.content}
                      </div>
                      
                      {/* 操作按钮 */}
                      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-200">
                        <button className="flex items-center gap-1 text-xs text-gray-500 hover:text-[#1890FF] transition-colors">
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        <div className="ml-auto flex items-center gap-4">
                          <button className="flex items-center gap-1 text-xs text-gray-500 hover:text-[#1890FF] transition-colors">
                            <ThumbsUp className="w-3.5 h-3.5" />
                          </button>
                          <button className="flex items-center gap-1 text-xs text-gray-500 hover:text-[#1890FF] transition-colors">
                            <ThumbsDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* 正在输入提示 */}
          {isTyping && (
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
              <span>智能生成中</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* 底部输入区 */}
        <div className="border-t border-gray-200 px-6 py-4 bg-[rgb(239,243,248)]">
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="有问题尽管问我~"
                className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:border-[#1890FF] text-sm text-gray-900"
              />
            </div>
            <button
              onClick={handleSend}
              disabled={!inputValue.trim()}
              className="p-2 bg-[#1890FF] text-white rounded-lg hover:bg-[#0189FF] transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <div className="mt-2 text-xs text-gray-400 text-center text-[9px]">
            Powered by 通义千问 <span className="text-gray-300">丨</span> <button onClick={() => setShowPrivacyModal(true)} className="hover:text-gray-600 transition-colors text-[9px]">隐私保护</button>
          </div>
        </div>
      </div>

      {/* 隐私保护弹窗 */}
      {showPrivacyModal && (
        <>
          {/* 遮罩层 */}
          <div
            className="fixed inset-0 bg-black/40 z-[102]"
            onClick={() => setShowPrivacyModal(false)}
          />

          {/* 从下往上弹出的弹窗 - 宽度与侧边栏相同 */}
          <div className="fixed bottom-0 right-0 w-[475px] bg-white rounded-tl-2xl shadow-2xl z-[103] h-[860px] flex flex-col animate-slide-up">
            {/* 头部 */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl text-[#262626]">AI隐私保护</h2>
              <button
                onClick={() => setShowPrivacyModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* 内容区域 - 显示图片 */}
            <div className="flex-1 overflow-y-auto">
              <img 
                src={privacyImage} 
                alt="AI隐私保护" 
                className="w-full h-auto"
              />
            </div>
          </div>
        </>
      )}
    </>
  );
}