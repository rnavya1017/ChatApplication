package com.chatapp.model;

import java.util.HashSet;
import java.util.Set;

public class ChatRoom {

    private String id;
    private String name;
    private String description;
    private Set<String> users;

    public ChatRoom() {
        this.users = new HashSet<>();
    }

    public ChatRoom(String id, String name, String description) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.users = new HashSet<>();
    }

    // Add user to room
    public void addUser(String username) {
        this.users.add(username);
    }

    // Remove user from room
    public void removeUser(String username) {
        this.users.remove(username);
    }

    // Get user count
    public int getUserCount() {
        return this.users.size();
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Set<String> getUsers() {
        return users;
    }

    public void setUsers(Set<String> users) {
        this.users = users;
    }
}
