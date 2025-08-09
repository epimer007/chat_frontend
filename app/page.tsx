'use client'

import { useState, useEffect } from 'react'
import { ConversationList } from '@/components/conversation-list'
import { MessageView } from '@/components/message-view'
import { Conversation, Message } from '@/types'
import { ArrowLeft, Phone, Video, MoreVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'




const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export default function WhatsAppInterface() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [isMobile, setIsMobile] = useState(false)

  // Check if mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Fetch conversations
  const fetchConversations = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/conversations`)
      const data = await response.json()
      console.log('🔍 Frontend - Raw conversations data:', data)
      
      // Debug each conversation
      data.forEach((conv: Conversation, index: number) => {
        console.log(`📞 Conversation ${index + 1}:`, {
          id: conv._id,
          senderName: conv.senderName,
          lastMessage: conv.lastMessage?.substring(0, 50)
        })
      })
      
      setConversations(data)
    } catch (error) {
      console.error('❌ Failed to fetch conversations:', error)
    } finally {
      setLoading(false)
    }
  }

  // Fetch messages for selected conversation
  const fetchMessages = async (waId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/messages/${waId}`)
      const data = await response.json()
      console.log(`📨 Messages for ${waId}:`, data.length, 'messages')
      setMessages(data)
    } catch (error) {
      console.error('❌ Failed to fetch messages:', error)
    }
  }

  // Send message
  const sendMessage = async (waId: string, messageBody: string) => {
    try {
      const originalConversation = conversations.find(c => c._id === waId)
      
      const response = await fetch(`${API_BASE_URL}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          waId,
          senderName: originalConversation?.senderName || 'Business',
          messageBody,
          direction: 'outgoing'
        }),
      })
      
      if (response.ok) {
        await fetchMessages(waId)
        await fetchConversations()
      }
    } catch (error) {
      console.error('❌ Failed to send message:', error)
    }
  }

  useEffect(() => {
    fetchConversations()
    const interval = setInterval(fetchConversations, 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation)
    }
  }, [selectedConversation])

  const handleConversationSelect = (waId: string) => {
    setSelectedConversation(waId)
  }

  const handleBackToList = () => {
    setSelectedConversation(null)
  }

  const selectedConversationData = conversations.find(c => c._id === selectedConversation)

  // Enhanced display name function
  const getDisplayName = (conversation: Conversation) => {
    console.log('🏷️ Getting display name for:', {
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
      console.log('✅ Using sender name:', conversation.senderName)
      return conversation.senderName
    }
    
    // Fallback to formatted phone number
    const phoneNumber = conversation._id
    console.log('📞 Using phone number fallback:', phoneNumber)
    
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

  // Mobile view - Single header approach
  if (isMobile) {
    return (
      <div className="h-[100dvh] bg-[#111b21] flex flex-col">
        {!selectedConversation ? (
          <ConversationList
            conversations={conversations}
            selectedConversation={selectedConversation}
            onConversationSelect={handleConversationSelect}
            loading={loading}
            isMobile={true}
          />
        ) : selectedConversationData ? (
          <>
            {/* Single Mobile Chat Header */}
            <div className="bg-[#0b141a] text-white p-4 flex items-center space-x-3 border-b border-[#313d45]">
              <button 
                onClick={handleBackToList} 
                className="p-1 hover:bg-[#313d45] light:hover:bg-gray-200 rounded text-[#e9edef] light:text-gray-900"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="w-10 h-10 bg-[#6b7c85] rounded-full flex items-center justify-center">
                <span className="text-white font-medium text-sm">
                  {getDisplayName(selectedConversationData).charAt(0)?.toUpperCase() || '?'}
                </span>
              </div>
              <div className="flex-1">
                <h2 className="font-medium text-base text-[#e9edef]">
                  {getDisplayName(selectedConversationData)}
                </h2>
                <p className="text-xs text-[#8696a0]">+{selectedConversationData._id}</p>
              </div>
              <div className="flex items-center space-x-1">
                <Button variant="ghost" size="sm" className="text-[#8696a0] hover:text-[#e9edef] hover:bg-[#313d45] p-2">
                  <Phone className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="text-[#8696a0] hover:text-[#e9edef] hover:bg-[#313d45] p-2">
                  <Video className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="text-[#8696a0] hover:text-[#e9edef] hover:bg-[#313d45] p-2">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <MessageView
              conversation={selectedConversationData}
              messages={messages}
              onSendMessage={(messageBody) => 
                sendMessage(selectedConversation, messageBody)
              }
              isMobile={true}
            />
          </>
        ) : null}
      </div>
    )
  }

  // Desktop view
  return (
    <div className="h-screen bg-[#0b141a] flex">
      {/* Sidebar */}
      <div className="w-[450px] bg-[#0b141a] border-r border-[#313d45] flex flex-col">
        <ConversationList
          conversations={conversations}
          selectedConversation={selectedConversation}
          onConversationSelect={handleConversationSelect}
          loading={loading}
          isMobile={false}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {selectedConversation && selectedConversationData ? (
          <MessageView
            conversation={selectedConversationData}
            messages={messages}
            onSendMessage={(messageBody) => 
              sendMessage(selectedConversation, messageBody)
            }
            isMobile={false}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center bg-[#0b141a] border-l border-[#313d45]">
            <div className="text-center text-[#8696a0] max-w-md px-8">
              <div className="w-80 h-80 mx-auto mb-8 opacity-80">
                <img 
                  src="/whatsimage.png?height=320&width=320" 
                  alt="WhatsApp Web" 
                  className="w-full h-full object-contain"
                />
              </div>
              <h2 className="text-[32px] font-light mb-6 text-[#e9edef]">WhatsApp Web</h2>
              <p className="text-[#8696a0] leading-relaxed text-sm mb-8">
                Send and receive messages without keeping your phone online.<br />
                Use WhatsApp on up to 4 linked devices and 1 phone at the same time.
              </p>
              <div className="flex items-center justify-center text-sm text-[#8696a0]">
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
                Your personal messages are end-to-end encrypted
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
