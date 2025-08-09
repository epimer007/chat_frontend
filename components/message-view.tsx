import { useState, useRef, useEffect } from 'react'
import { Conversation, Message } from '@/types'
import { format, isToday, isYesterday } from 'date-fns'
import { Send, Phone, Video, MoreVertical, Smile, Paperclip, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface MessageViewProps {
  conversation: Conversation
  messages: Message[]
  onSendMessage: (message: string) => void
  isMobile: boolean
}

export function MessageView({ conversation, messages, onSendMessage, isMobile }: MessageViewProps) {
  const [newMessage, setNewMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (newMessage.trim()) {
      setIsTyping(true)
      onSendMessage(newMessage.trim())
      setNewMessage('')
      setTimeout(() => setIsTyping(false), 1000)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage(e)
    }
  }

  // Enhanced display name function
  const getDisplayName = (conversation: Conversation) => {
    if (conversation.senderName && 
        typeof conversation.senderName === 'string' &&
        conversation.senderName.trim() !== '' && 
        conversation.senderName !== 'Unknown' && 
        conversation.senderName !== 'Business' &&
        conversation.senderName !== 'null' &&
        conversation.senderName !== null) {
      return conversation.senderName
    }
    
    const phoneNumber = conversation._id
    if (phoneNumber && phoneNumber.length >= 10) {
      const cleaned = phoneNumber.replace(/\D/g, '')
      if (cleaned.length >= 12) {
        return `+${cleaned.slice(0, 2)} ${cleaned.slice(2, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8)}`
      } else if (cleaned.length >= 10) {
        return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`
      }
    }
    
    return `+${phoneNumber}`
  }

  // Group messages by date
  const groupedMessages = messages.reduce((groups: { [key: string]: Message[] }, message) => {
    const date = format(new Date(message.timestamp), 'yyyy-MM-dd')
    if (!groups[date]) {
      groups[date] = []
    }
    groups[date].push(message)
    return groups
  }, {})

  const formatDateHeader = (dateString: string) => {
    const date = new Date(dateString)
    if (isToday(date)) {
      return 'Today'
    } else if (isYesterday(date)) {
      return 'Yesterday'
    } else {
      return format(date, 'MMMM d, yyyy')
    }
  }

  const displayName = getDisplayName(conversation)

  return (
    <div className="flex flex-col h-full bg-[#0b141a] dark:bg-[#0b141a] light:bg-[#f8f9fa]">
      {/* Header - Desktop only (mobile header is handled in parent) */}
      {!isMobile && (
        <div className="bg-[#202c33] dark:bg-[#202c33] light:bg-white border-b border-[#313d45] light:border-gray-200 px-4 py-3 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 bg-[#6b7c85] light:bg-gray-400 rounded-full flex items-center justify-center">
              <span className="text-white font-medium text-base">
                {displayName.charAt(0)?.toUpperCase() || '?'}
              </span>
            </div>
            <div>
              <h2 className="font-medium text-[#e9edef] light:text-gray-900 text-base">{displayName}</h2>
              <p className="text-sm text-[#8696a0] light:text-gray-500">+{conversation._id}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" className="text-[#8696a0] light:text-gray-600 hover:text-[#e9edef] light:hover:text-gray-900 hover:bg-[#313d45] light:hover:bg-gray-100 p-2">
              <Search className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="sm" className="text-[#8696a0] light:text-gray-600 hover:text-[#e9edef] light:hover:text-gray-900 hover:bg-[#313d45] light:hover:bg-gray-100 p-2">
              <Phone className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="sm" className="text-[#8696a0] light:text-gray-600 hover:text-[#e9edef] light:hover:text-gray-900 hover:bg-[#313d45] light:hover:bg-gray-100 p-2">
              <Video className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="sm" className="text-[#8696a0] light:text-gray-600 hover:text-[#e9edef] light:hover:text-gray-900 hover:bg-[#313d45] light:hover:bg-gray-100 p-2">
              <MoreVertical className="h-5 w-5" />
            </Button>
          </div>
        </div>
      )}

      {/* Messages Area - Fixed height and theming */}
      <div 
        className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#0b141a] dark:bg-[#0b141a] light:bg-[#efeae2]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3e%3cg fill='%23182229' fillOpacity='0.06'%3e%3cpath d='M50 30c11.046 0 20 8.954 20 20s-8.954 20-20 20-20-8.954-20-20 8.954-20 20-20zm0 5c-8.284 0-15 6.716-15 15s6.716 15 15 15 15-6.716 15-15-6.716-15-15-15z'/%3e%3c/g%3e%3c/svg%3e")`
        }}
      >
        {Object.keys(groupedMessages).length === 0 ? (
          <div className="text-center text-[#8696a0] light:text-gray-500 mt-8">
            <div className="w-16 h-16 mx-auto mb-4 opacity-30">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h4l4 4 4-4h4c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
              </svg>
            </div>
            <p className="text-lg mb-2">No messages yet</p>
            <p className="text-sm">Start the conversation with {displayName}!</p>
          </div>
        ) : (
          Object.entries(groupedMessages).map(([date, dateMessages]) => (
            <div key={date} className="space-y-3">
              {/* Date header */}
              <div className="flex justify-center">
                <div className="bg-[#182229] light:bg-white px-3 py-1 rounded-md shadow-sm border light:border-gray-200">
                  <span className="text-xs text-[#8696a0] light:text-gray-500 font-medium">
                    {formatDateHeader(date)}
                  </span>
                </div>
              </div>
              
              {/* Messages for this date */}
              {dateMessages.map((message, index) => (
                <MessageBubble 
                  key={message._id} 
                  message={message} 
                  isMobile={isMobile}
                  showAvatar={index === 0 || dateMessages[index - 1].direction !== message.direction}
                />
              ))}
            </div>
          ))
        )}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-[#202c33] light:bg-white rounded-lg px-4 py-2 shadow-sm border light:border-gray-200">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-[#8696a0] light:bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-[#8696a0] light:bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-[#8696a0] light:bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area - Fixed to bottom with no extra space */}
<div
  className="flex-shrink-0 dark:bg-[#0b141a] light:bg-[#f0f0f0] light:border-gray-200 px-4 py-3"
  style={{ marginBottom: 'env(safe-area-inset-bottom, 12px)' }}
>
  <form onSubmit={handleSendMessage} className="flex items-center space-x-3 w-full">
  

    {/* Combined Input + Send Button */}
    <div className="flex items-center flex-1 bg-[#2a3942] light:bg-white rounded-full px-3 h-[48px] w-[100px]">

      {/* Attachment Button */}
       <Button
      type="button"
      variant="ghost"
      size="sm"
      className="flex-shrink-0 text-[#8696a0] light:text-gray-600 hover:text-[#e9edef] 
                 light:hover:text-gray-900 hover:bg-[#313d45] light:hover:bg-gray-100 p-2 rounded-full"
    >
      <Paperclip className="h-5 w-5" />
    </Button>

      <Input
        ref={inputRef}
        value={newMessage}
        onChange={(e) => setNewMessage(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder="Type a message"
        className="flex-1 bg-transparent border-none text-[#e9edef] light:text-gray-900 
                   placeholder:text-[#8696a0] light:placeholder:text-gray-500 focus:ring-0 focus:outline-none
                   text-[15px]"
        disabled={isTyping}
      />

    

      {/* Send Button inside box */}
      <Button 
        type="submit" 
        size="sm" 
        className="bg-[#00a884] hover:bg-[#00a884]/90 text-white rounded-full p-2 
                   min-w-[40px] h-[35px] disabled:opacity-50 disabled:cursor-not-allowed ml-1"
        disabled={!newMessage.trim() || isTyping}
      >
        <Send className="h-5 w-5" />
      </Button>
    </div>
  </form>
</div>


    </div>
  )
}

function MessageBubble({ 
  message, 
  isMobile, 
  showAvatar 
}: { 
  message: Message
  isMobile: boolean
  showAvatar: boolean
}) {
  const isOutgoing = message.direction === 'outgoing'
  
  return (
    <div className={`flex ${isOutgoing ? 'justify-end' : 'justify-start'} px-2`}>
      <div className={`flex items-end space-x-2 max-w-[70%] ${isMobile ? 'max-w-[85%]' : 'max-w-[70%]'} ${
        isOutgoing ? 'flex-row-reverse space-x-reverse' : ''
      }`}>
        {/* Avatar for incoming messages */}
        {!isOutgoing && (
          <div className={`w-8 h-8 rounded-full flex-shrink-0 ${
            showAvatar ? 'bg-[#6b7c85] light:bg-gray-400' : 'bg-transparent'
          }`}>
            {showAvatar && (
              <div className="w-full h-full bg-[#6b7c85] light:bg-gray-400 rounded-full flex items-center justify-center">
                <span className="text-white font-medium text-xs">
                  {message.senderName?.charAt(0)?.toUpperCase() || '?'}
                </span>
              </div>
            )}
          </div>
        )}
        
        {/* Message bubble */}
        <div
          className={`px-3 py-2 rounded-lg shadow-sm max-w-full break-words ${
            isOutgoing
              ? 'bg-[#005c4b] light:bg-[#d9fdd3] text-[#e9edef] light:text-gray-900 rounded-br-sm'
              : 'bg-[#202c33] light:bg-white text-[#e9edef] light:text-gray-900 rounded-bl-sm border light:border-gray-200'
          }`}
        >
          <p className={`${isMobile ? 'text-sm' : 'text-[14px]'} leading-[1.4] whitespace-pre-wrap`}>
            {message.messageBody}
          </p>
          <div className={`flex items-center justify-end mt-1 space-x-1 ${
            isOutgoing ? 'text-[#8696a0] light:text-gray-600' : 'text-[#8696a0] light:text-gray-500'
          }`}>
            <span className="text-[11px] select-none">
              {format(new Date(message.timestamp), 'HH:mm')}
            </span>
            {isOutgoing && (
              <div className="w-4 h-4">
                <StatusIcon status={message.status} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatusIcon({ status }: { status: string }) {
  return (
    <div className="w-4 h-4 text-[#8696a0] light:text-gray-600">
      {status === 'sent' && (
        <svg viewBox="0 0 16 16" fill="currentColor">
          <path d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0z"/>
        </svg>
      )}
      {status === 'delivered' && (
        <svg viewBox="0 0 16 16" fill="currentColor">
          <path d="M12.354 4.354a.5.5 0 0 0-.708-.708L5 10.293 1.854 7.146a.5.5 0 1 0-.708.708l3.5 3.5a.5.5 0 0 0 .708 0l7-7zm-4.208 7-.896-.897.707-.707.543.543 6.646-6.647a.5.5 0 0 1 .708.708l-7 7a.5.5 0 0 1-.708 0z"/>
        </svg>
      )}
      {status === 'read' && (
        <svg viewBox="0 0 16 16" fill="currentColor" className="text-[#53bdeb]">
          <path d="M12.354 4.354a.5.5 0 0 0-.708-.708L5 10.293 1.854 7.146a.5.5 0 1 0-.708.708l3.5 3.5a.5.5 0 0 0 .708 0l7-7zm-4.208 7-.896-.897.707-.707.543.543 6.646-6.647a.5.5 0 0 1 .708.708l-7 7a.5.5 0 0 1-.708 0z"/>
        </svg>
      )}
    </div>
  )
}
