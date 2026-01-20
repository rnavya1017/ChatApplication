package com.chatapp.service;

import com.chatapp.model.ChatRoom;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.util.Collection;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ChatRoomService {

    // In-memory storage for chat rooms
    private final Map<String, ChatRoom> chatRooms = new ConcurrentHashMap<>();

    /**
     * Initialize default chat rooms
     */
    @PostConstruct
    public void init() {
        // Create default rooms
        createRoom("general", "🌐 General", "General discussion for everyone");
        createRoom("tech", "💻 Technology", "Discuss the latest in tech");
        createRoom("gaming", "🎮 Gaming", "Talk about your favorite games");
        createRoom("music", "🎵 Music", "Share and discuss music");
        createRoom("movies", "🎬 Movies & TV", "Movie and TV show discussions");
        createRoom("random", "🎲 Random", "Random topics and fun conversations");
    }

    /**
     * Create a new chat room
     */
    public ChatRoom createRoom(String id, String name, String description) {
        ChatRoom room = new ChatRoom(id, name, description);
        chatRooms.put(id, room);
        return room;
    }

    /**
     * Get all chat rooms
     */
    public Collection<ChatRoom> getAllRooms() {
        return chatRooms.values();
    }

    /**
     * Get a specific room by ID
     */
    public ChatRoom getRoom(String roomId) {
        return chatRooms.get(roomId);
    }

    /**
     * Add user to a room
     */
    public void addUserToRoom(String roomId, String username) {
        ChatRoom room = chatRooms.get(roomId);
        if (room != null) {
            room.addUser(username);
        }
    }

    /**
     * Remove user from a room
     */
    public void removeUserFromRoom(String roomId, String username) {
        ChatRoom room = chatRooms.get(roomId);
        if (room != null) {
            room.removeUser(username);
        }
    }

    /**
     * Remove user from all rooms
     */
    public void removeUserFromAllRooms(String username) {
        for (ChatRoom room : chatRooms.values()) {
            room.removeUser(username);
        }
    }
}
