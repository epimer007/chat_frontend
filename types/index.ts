export interface Conversation {
  _id: string
  senderName: string
  lastMessage: string
  lastTimestamp: string
  lastStatus: string
}

export interface Message {
  _id: string
  waId: string
  senderName: string
  messageId: string
  messageBody: string
  direction: 'incoming' | 'outgoing'
  status: string
  timestamp: string
}
