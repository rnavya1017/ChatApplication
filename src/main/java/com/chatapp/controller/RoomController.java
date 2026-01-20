package com.chatapp.controller;

import com.chatapp.model.ChatRoom;
import com.chatapp.service.ChatRoomService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collection;

@RestController
@RequestMapping("/api/rooms")
@CrossOrigin(origins = "*")
public class RoomController {

    @Autowired
    private ChatRoomService chatRoomService;

    /**
     * Get all available chat rooms
     */
    @GetMapping
    public ResponseEntity<Collection<ChatRoom>> getAllRooms() {
        return ResponseEntity.ok(chatRoomService.getAllRooms());
    }

    /**
     * Get a specific room by ID
     */
    @GetMapping("/{roomId}")
    public ResponseEntity<ChatRoom> getRoom(@PathVariable String roomId) {
        ChatRoom room = chatRoomService.getRoom(roomId);
        if (room != null) {
            return ResponseEntity.ok(room);
        }
        return ResponseEntity.notFound().build();
    }

    /**
     * Create a new chat room
     */
    @PostMapping
    public ResponseEntity<ChatRoom> createRoom(@RequestBody ChatRoom room) {
        ChatRoom createdRoom = chatRoomService.createRoom(room.getId(), room.getName(), room.getDescription());
        return ResponseEntity.ok(createdRoom);
    }

    /**
     * Get users in a specific room
     */
    @GetMapping("/{roomId}/users")
    public ResponseEntity<?> getRoomUsers(@PathVariable String roomId) {
        ChatRoom room = chatRoomService.getRoom(roomId);
        if (room != null) {
            return ResponseEntity.ok(room.getUsers());
        }
        return ResponseEntity.notFound().build();
    }
}
