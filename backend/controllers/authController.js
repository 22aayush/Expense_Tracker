const User = require("../models/User.js");
const jwt = require("jsonwebtoken");

//Generate JWT token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1h" });
}

//Register User
exports.registerUser = async (req, res) => {
    const { fullName, email, password } = req.body;

    //Validation: Check for missing fields
    if(!fullName || !email || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }

    try {
        //Check if email already exists
        const existingUser = await User.findOne({ email });
        if(existingUser) {
            return res.status(400).json({ message: "Email already in use"});
        }

        // 2. Capture the file path from Multer (req.file)
        let profileImageUrl = null;
        if (req.file) {
            profileImageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
        }
        
        //Create the user
        const user = await User.create({
            fullName, email, password, profileImageUrl,
        });
        res.status(201).json({
            id: user._id,
            user,
            token: generateToken(user._id),
        })
    }
    catch (err) {
        res.status(500)
        .json({ message: "Error registering user", error: err.message });
    }
};

//Login User
exports.loginUser = async (req, res) => {
    const { email, password } = req.body;
    if(!email || !password) {
        return res.status(400).json({ message: "All fields are required" });
    }
    try {
        const user = await User.findOne({ email });
        if(!user || !(await user.comparePassword(password))) {
            return res.status(400).json({ message: "Invalid credientials" });
        }
        res.status(200).json({
            id: user._id,
            user,
            token: generateToken(user._id),
        });
    }
    catch(err) {
        res.status(200).json({ message: "Error registering user", error: err.message });
    }
};

//Get User Info
exports.getUserInfo = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");
        if(!user) {
            return res.status(400).json({ message: "User not found" });
        }
        res.status(200).json(user);
    }
    catch (err) {
        res.status(500).json({ message: "Error registering user", error: err.message });
    }
};