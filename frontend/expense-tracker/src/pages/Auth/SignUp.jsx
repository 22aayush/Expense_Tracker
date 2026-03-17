import React, { useContext, useState } from 'react';
import AuthLayout from "../../components/layouts/AuthLayout.jsx";
import { useNavigate } from "react-router-dom";
import Input from "../../components/Inputs/Input.jsx";
import { Link } from "react-router-dom";
import { validateEmail } from "../../utils/helper.js";
import ProfilePhotoSelector from '../../components/Inputs/ProfilePhotoSelector.jsx';
import axiosInstance from '../../utils/axiosInstance.js';
import { API_PATHS } from '../../utils/apiPaths.js';
import { UserContext } from '../../context/UserContext.jsx';

export default function SignUp() {
  const [profilePic, setProfilePic] = useState(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const {updateUser} = useContext(UserContext);
  const navigate = useNavigate();

  // Image upload function
  const uploadImage = async (imageFile) => {
    try {
      const formData = new FormData();
      formData.append("image", imageFile); // Field name "image"
      
      const response = await axiosInstance.post(
        API_PATHS.IMAGE.UPLOAD_IMAGE, 
        formData
        // Don't set Content-Type header, axios will set it automatically for FormData
      );
      
      return response.data;
    } catch (error) {
      console.error("Image upload error:", error);
      throw new Error("Failed to upload image");
    }
  };

  //Handle Sign Up Form Submit
  const handleSignUp = async (e) => {
    e.preventDefault();
    let profileImageUrl = "";
    
    // Validations
    if(!fullName) {
      setError("Please enter your name");
      return;
    }
    if(!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if(!password) {
      setError("Please enter the password");
      return;
    }
    setError("");

    //SignUp API Call
    try {
      // Step 1: Upload image if present
      if(profilePic) {
        const imgUploadRes = await uploadImage(profilePic);
        profileImageUrl = imgUploadRes.imageUrl || "";
        console.log("Uploaded image URL:", profileImageUrl);
      }

      // Step 2: Register user with image URL
      const response = await axiosInstance.post(API_PATHS.AUTH.REGISTER, {
        fullName, 
        email, 
        password, 
        profileImageUrl
      });
      
      const { token, user } = response.data;
      if(token) {
        localStorage.setItem("token", token);
        updateUser(user);
        navigate("/dashboard");
      }
    }
    catch (error) {
      console.error("Signup error:", error);
      if(error.response && error.response.data.message) {
        setError(error.response.data.message);
      }
      else if(error.response && error.response.data.error) {
        setError(error.response.data.error);
      }
      else {
        setError("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <AuthLayout>
      <div className="lg:w-[100%] h-auto md:h-full mt-10 md:mt-0 flex flex-col justify-center">
        <h3 className="text-xl font-semibold text-black">Create an Account</h3>
        <p className="text-xs text-slate-700 mt-[5px] mb-6">Join us today by entering your details below.</p>

        <form onSubmit={handleSignUp}>
          <ProfilePhotoSelector image={profilePic} setImage={setProfilePic} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input value={fullName} onChange={({ target }) => setFullName(target.value)} label="Full Name" placeholder="John" type="text" />

            <Input type="text" value={email} onChange={({ target }) => setEmail(target.value)} label="Email Address" placeholder="john@example.com" />
            <div className="col-span-2">   
              <Input type="password" value={password} onChange={({ target }) => setPassword(target.value)} label="Password" placeholder="Min 8 Characters" />
            </div>
          </div>
          {error && <p className="text-red-500 text-xs pb-2.5">{error}</p>}
          <button type="submit" className="btn-primary">SIGN UP</button>
          <p className="text-[13px] text-slate-800 mt-3">Already have an account?{" "} 
          <Link className="font-medium text-primary underline" to="/login">Login</Link></p>
        </form>
      </div>
    </AuthLayout>
  )
}
