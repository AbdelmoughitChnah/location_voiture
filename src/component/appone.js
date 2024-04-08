// Appone.js
import React from 'react';
import Header from './home/header';
import Singlevoiture from './nosvoitures/singlevoiture/singlevoiture';
// import Section from './home/section';
// import Login from './Auth/login';
// import Register from './Auth/register';
// import Contact from './Contact/contact';
// import AboutUs from './AboutUs/AboutUs';
// import Nosvoitures from './nosvoitures/nosvoitures';
// import { Route, Routes } from 'react-router-dom'; // Remove BrowserRouter import


const Appone = () => {
    return (
        <div>
            {
                /*  <Singlevoiture/>*/ 
            }
           <Header />
            {/* <Routes>
                <Route path='/' element={<Section />} />
                <Route path='/Nosvoitures' element={<Nosvoitures />} />
                <Route path='/login' element={<Login />} />
                <Route path='/register' element={<Register />} />
                <Route path='/contact' element={<Contact />} />
                <Route path='/aboutUs' element={<AboutUs />} />
            </Routes> */}
        </div>
    );
}

export default Appone;
