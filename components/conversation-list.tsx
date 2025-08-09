import { Conversation } from '@/types'
import { formatDistanceToNow, format, isToday, isYesterday } from 'date-fns'
import { Loader2, Search, MoreVertical, MessageSquare } from 'lucide-react'
import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/theme-toggle'

interface ConversationListProps {
  conversations: Conversation[]
  selectedConversation: string | null
  onConversationSelect: (waId: string) => void
  loading: boolean
  isMobile: boolean
}

export function ConversationList({
  conversations,
  selectedConversation,
  onConversationSelect,
  loading,
  isMobile
}: ConversationListProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('All')

  const filteredConversations = conversations.filter(conversation =>
    conversation.senderName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conversation._id.includes(searchTerm)
  )

  // Enhanced display name function
  const getDisplayName = (conversation: Conversation) => {
    console.log('🏷️ ConversationList - Processing:', {
      id: conversation._id,
      senderName: conversation.senderName,
      type: typeof conversation.senderName
    })
    
    // Check if we have a valid sender name
    if (conversation.senderName && 
        typeof conversation.senderName === 'string' &&
        conversation.senderName.trim() !== '' && 
        conversation.senderName !== 'Unknown' && 
        conversation.senderName !== 'Business' &&
        conversation.senderName !== 'null' &&
        conversation.senderName !== null) {
      console.log('✅ ConversationList - Using sender name:', conversation.senderName)
      return conversation.senderName
    }
    
    // Fallback to formatted phone number
    const phoneNumber = conversation._id
    console.log('📞 ConversationList - Using phone fallback:', phoneNumber)
    
    if (phoneNumber && phoneNumber.length >= 10) {
      // Format phone number nicely
      const cleaned = phoneNumber.replace(/\D/g, '')
      if (cleaned.length >= 12) {
        return `+${cleaned.slice(0, 2)} ${cleaned.slice(2, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8)}`
      } else if (cleaned.length >= 10) {
        return `+${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`
      }
    }
    
    return `+${phoneNumber}`
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#202c33]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#00a884] mx-auto mb-2" />
          <p className="text-[#8696a0] text-sm">Loading conversations...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-[#202c33]">
      {/* Header */}
      <div className="p-4 bg-[#0b141a] border-b border-[#313d45]">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-[24px] font-medium text-[#e9edef]">WhatsApp</h1>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" className="text-[#8696a0] hover:text-[#e9edef] hover:bg-[#313d45] p-2">
              <MessageSquare className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="sm" className="text-[#8696a0] hover:text-[#e9edef] hover:bg-[#313d45] p-2">
              <MoreVertical className="h-5 w-5" />
            </Button>
            <ThemeToggle />
          </div>
        </div>
        
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#8696a0] h-4 w-4" />
          <Input
            placeholder="Search or start a new chat"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 bg-[#2a3942] border-none text-[#e9edef] placeholder:text-[#8696a0] focus:bg-[#2a3942] h-[35px] rounded-lg"
          />
        </div>
      </div>

      {/* Filter tabs */}
      <div className="px-4 py-3 bg-[#0b141a] border-b border-[#313d45]">
        <div className="flex space-x-6">
          {['All', 'Unread', 'Favourites', 'Groups'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`text-sm font-medium pb-2 border-b-2 transition-colors ${
                activeTab === tab
                  ? 'text-[#00a884] border-[#00a884]'
                  : 'text-[#8696a0] border-transparent hover:text-[#e9edef]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Conversations */}
      <div className="flex-1 overflow-y-auto bg-[#0b141a]">
        {filteredConversations.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-[#8696a0] p-8">
            <div className="text-center">
              <p className="mb-2">No conversations found</p>
              {searchTerm && (
                <p className="text-sm">Try adjusting your search terms</p>
              )}
            </div>
          </div>
        ) : (
          filteredConversations.map((conversation) => (
            <ConversationItem
              key={conversation._id}
              conversation={conversation}
              isSelected={selectedConversation === conversation._id}
              onClick={() => onConversationSelect(conversation._id)}
              isMobile={isMobile}
              displayName={getDisplayName(conversation)}
            />
          ))
        )}
      </div>
    </div>
  )
}

function ConversationItem({ 
  conversation, 
  isSelected, 
  onClick, 
  isMobile,
  displayName
}: { 
  conversation: Conversation
  isSelected: boolean
  onClick: () => void
  isMobile: boolean
  displayName: string
}) {
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    if (isToday(date)) {
      return format(date, 'HH:mm')
    } else if (isYesterday(date)) {
      return 'Yesterday'
    } else {
      return format(date, 'dd/MM/yyyy')
    }
  }

  // Check if we should show phone number as subtitle
  const shouldShowPhoneSubtitle = conversation.senderName && 
    typeof conversation.senderName === 'string' &&
    conversation.senderName.trim() !== '' && 
    conversation.senderName !== 'Unknown' && 
    conversation.senderName !== 'Business' &&
    conversation.senderName !== 'null' &&
    conversation.senderName !== null &&
    !conversation.senderName.startsWith('+') // Don't show if displayName is already a phone number

  return (
    <div
      onClick={onClick}
      className={`px-4 py-3 cursor-pointer hover:bg-[#2a3942] transition-all duration-200 border-b border-[#313d45]/30 ${
        isSelected ? 'bg-[#2a3942]' : ''
      }`}
    >
      <div className="flex items-center space-x-3">
        {/* Avatar */}
        <div className="w-[49px] h-[49px] bg-[#6b7c85] rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-white font-medium text-lg">
            {displayName.charAt(0)?.toUpperCase() || '?'}
          </span>
        </div>
        
        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-medium text-[#e9edef] truncate text-[17px]">
              {displayName}
            </h3>
            <span className="text-[#8696a0] flex-shrink-0 text-xs">
              {conversation.lastTimestamp && formatTime(conversation.lastTimestamp)}
            </span>
          </div>
          
          <div className="flex items-center justify-between">
            <p className="text-[#8696a0] truncate text-sm leading-5">
              {conversation.lastMessage || 'No messages yet'}
            </p>
            
            {/* Status indicator */}
            {conversation.lastStatus && (
              <div className="flex-shrink-0 ml-2">
                <StatusIndicator status={conversation.lastStatus} />
              </div>
            )}
          </div>
          
          {/* Show phone number as subtitle only if we have a proper name */}
          {shouldShowPhoneSubtitle && (
            <p className="text-[#8696a0] text-xs mt-1">
              +{conversation._id}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function StatusIndicator({ status }: { status: string }) {
  const getStatusProps = (status: string) => {
    switch (status) {
      case 'sent': 
        return { color: 'text-[#8696a0]', icon: 'single-check' }
      case 'delivered': 
        return { color: 'text-[#8696a0]', icon: 'double-check' }
      case 'read': 
        return { color: 'text-[#53bdeb]', icon: 'double-check-blue' }
      default: 
        return { color: 'text-[#8696a0]', icon: 'single-check' }
    }
  }

  const { color, icon } = getStatusProps(status)

  return (
    <div className={`w-4 h-4 ${color}`}>
      {icon === 'single-check' && (
        <svg viewBox="0 0 16 16" fill="currentColor">
          <path d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0z"/>
        </svg>
      )}
      {(icon === 'double-check' || icon === 'double-check-blue') && (
        <svg viewBox="0 0 16 16" fill="currentColor">
          <path d="M12.354 4.354a.5.5 0 0 0-.708-.708L5 10.293 1.854 7.146a.5.5 0 1 0-.708.708l3.5 3.5a.5.5 0 0 0 .708 0l7-7zm-4.208 7-.896-.897.707-.707.543.543 6.646-6.647a.5.5 0 0 1 .708.708l-7 7a.5.5 0 0 1-.708 0z"/>
        </svg>
      )}
    </div>
  )
}
