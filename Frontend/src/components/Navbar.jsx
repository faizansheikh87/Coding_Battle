import React, { useEffect  } from 'react'
import logo from '../assets/images/logo.png' 
import {   useNavigate } from 'react-router-dom';
import { useContext } from "react";
import { MyContext } from '../MyContext';
 
import axios from 'axios';

const Navbar = () => {
 
  const { Islog, setIslog} = useContext(MyContext);
  const navigate = useNavigate();
  const handlelogin = () =>{
    navigate("login")
  }

  useEffect(() => {
  const handleauthentication = async () => {
    const token = localStorage.getItem("token");

    if (token) {
      try {
        const res = await axios.post(
          "http://localhost:5000/verification",
          {}, // POST body empty
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // If success, user is logged in
        if (res.status === 200) {
          setIslog(true);
        } else {
          setIslog(false);
          localStorage.removeItem("token");
          localStorage.removeItem("username");
        }

      } catch (err) {
        setIslog(false);
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        console.log(err)
      }
    } else {
      setIslog(false);
    }
  };

  handleauthentication();
}, []);

  return (
    <div className='flex justify-between items-center bg-black text-white text-2xl'>
        <div>
         <img src={logo} alt="logo" className='w-20 m-3 cursor-pointer' onClick={()=>navigate('/')}/>
        </div>
        <div className='flex space-x-30 items-center '>
        <div className='cursor-pointer' onClick={()=>{navigate("/leaderboard")}}> Leaderboard</div>
        <div className='cursor-pointer' onClick={()=> navigate('/works')}>How it Works</div>
        
        < div  className='m-3  border-2 border-green-300 p-2 rounded-3xl text-green-300 -ml-4 cursor-pointer '>
          {!Islog ? <button onClick={()=>handlelogin()}  >Login/SignUp</button> : <span>{localStorage.getItem("username")}</span>}
        </div>
       
        <div className='w-10'>

        </div>
    </div>

    </div>
  )
}

export default Navbar