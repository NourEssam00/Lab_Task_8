const express = require("express");
const app = express();

// ================= MIDDLEWARE =================
app.use(express.json());

// ================= IN-MEMORY STORAGE =================
let users = [];
let posts = [];
let comments = [];

let userIdCounter = 1;
let postIdCounter = 1;
let commentIdCounter = 1;

// ================= USERS =================

// Create user
app.post("/users", (req, res) => {
    const { username } = req.body;

    if (!username) {
        return res.status(400).json({ error: "Username is required" });
    }

    const newUser = {
        id: userIdCounter++,
        username
    };

    users.push(newUser);
    res.status(201).json(newUser);
});

// Get all users
app.get("/users", (req, res) => {
    res.json(users);
});

// Get user by id
app.get("/users/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const user = users.find(u => u.id === id);

    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }

    res.json(user);
});

// Delete user (and his posts & comments)
app.delete("/users/:id", (req, res) => {
    const id = parseInt(req.params.id);

    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) {
        return res.status(404).json({ error: "User not found" });
    }

    // delete user's posts
    const userPosts = posts.filter(p => p.userId === id);
    const userPostIds = userPosts.map(p => p.id);

    posts = posts.filter(p => p.userId !== id);
    comments = comments.filter(c => !userPostIds.includes(c.postId));

    // delete user
    users.splice(userIndex, 1);

    res.json({ message: "User and related data deleted successfully" });
});

// ================= POSTS =================

// Create post
app.post("/posts", (req, res) => {
    const { userId, content } = req.body;

    if (!userId || !content) {
        return res.status(400).json({ error: "userId and content are required" });
    }

    const userExists = users.find(u => u.id === userId);
    if (!userExists) {
        return res.status(404).json({ error: "User not found" });
    }

    const newPost = {
        id: postIdCounter++,
        userId,
        content
    };

    posts.push(newPost);
    res.status(201).json(newPost);
});

// Get all posts
app.get("/posts", (req, res) => {
    res.json(posts);
});

// Get post by id
app.get("/posts/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const post = posts.find(p => p.id === id);

    if (!post) {
        return res.status(404).json({ error: "Post not found" });
    }

    res.json(post);
});

// Get posts for a specific user
app.get("/users/:id/posts", (req, res) => {
    const userId = parseInt(req.params.id);
    const userPosts = posts.filter(p => p.userId === userId);

    res.json(userPosts);
});

// Delete post (and its comments)
app.delete("/posts/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const index = posts.findIndex(p => p.id === id);

    if (index === -1) {
        return res.status(404).json({ error: "Post not found" });
    }

    posts.splice(index, 1);
    comments = comments.filter(c => c.postId !== id);

    res.json({ message: "Post and related comments deleted successfully" });
});

// ================= COMMENTS =================

// Add comment to a post
app.post("/posts/:id/comments", (req, res) => {
    const postId = parseInt(req.params.id);
    const { content } = req.body;

    if (!content) {
        return res.status(400).json({ error: "Comment content is required" });
    }

    const postExists = posts.find(p => p.id === postId);
    if (!postExists) {
        return res.status(404).json({ error: "Post not found" });
    }

    const newComment = {
        id: commentIdCounter++,
        postId,
        content
    };

    comments.push(newComment);
    res.status(201).json(newComment);
});

// Get comments for a post
app.get("/posts/:id/comments", (req, res) => {
    const postId = parseInt(req.params.id);

    const postExists = posts.find(p => p.id === postId);
    if (!postExists) {
        return res.status(404).json({ error: "Post not found" });
    }

    const postComments = comments.filter(c => c.postId === postId);
    res.json(postComments);
});

// Delete comment
app.delete("/comments/:id", (req, res) => {
    const id = parseInt(req.params.id);
    const index = comments.findIndex(c => c.id === id);

    if (index === -1) {
        return res.status(404).json({ error: "Comment not found" });
    }

    comments.splice(index, 1);
    res.json({ message: "Comment deleted successfully" });
});

// ================= SERVER =================

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});
