package com.chatapp.controller;

import com.chatapp.model.ChatMessage;
import com.chatapp.model.ChatRoom;
import com.chatapp.service.ChatRoomService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class ChatController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private ChatRoomService chatRoomService;

    /**
     * Handle sending messages in a specific room
     */
    @MessageMapping("/chat/{roomId}/sendMessage")
    public void sendMessage(@DestinationVariable String roomId,
            @Payload ChatMessage chatMessage) {
        chatMessage.setRoomId(roomId);
        messagingTemplate.convertAndSend("/topic/room/" + roomId, chatMessage);
    }

    /**
     * Handle user joining a room
     */
    @MessageMapping("/chat/{roomId}/addUser")
    public void addUser(@DestinationVariable String roomId,
            @Payload ChatMessage chatMessage,
            SimpMessageHeaderAccessor headerAccessor) {
        // Add username to WebSocket session
        headerAccessor.getSessionAttributes().put("username", chatMessage.getSender());
        headerAccessor.getSessionAttributes().put("roomId", roomId);

        // Add user to room
        chatRoomService.addUserToRoom(roomId, chatMessage.getSender());

        // Set message properties
        chatMessage.setRoomId(roomId);
        chatMessage.setType(ChatMessage.MessageType.JOIN);
        chatMessage.setContent(chatMessage.getSender() + " joined the chat!");

        // Broadcast the join message
        messagingTemplate.convertAndSend("/topic/room/" + roomId, chatMessage);

        // Send updated room info
        ChatRoom room = chatRoomService.getRoom(roomId);
        messagingTemplate.convertAndSend("/topic/room/" + roomId + "/users", room);
    }

    /**
     * Handle user leaving a room
     */
    @MessageMapping("/chat/{roomId}/leaveUser")
    public void leaveUser(@DestinationVariable String roomId,
            @Payload ChatMessage chatMessage) {
        // Remove user from room
        chatRoomService.removeUserFromRoom(roomId, chatMessage.getSender());

        // Set message properties
        chatMessage.setRoomId(roomId);
        chatMessage.setType(ChatMessage.MessageType.LEAVE);
        chatMessage.setContent(chatMessage.getSender() + " left the chat!");

        // Broadcast the leave message
        messagingTemplate.convertAndSend("/topic/room/" + roomId, chatMessage);

        // Send updated room info
        ChatRoom room = chatRoomService.getRoom(roomId);
        messagingTemplate.convertAndSend("/topic/room/" + roomId + "/users", room);
    }
}
