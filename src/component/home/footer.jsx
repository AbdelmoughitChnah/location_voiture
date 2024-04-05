import React from 'react';
import '../home/footer.css';

export const Footer = () => {
    return (
        <footer className="footer">
            <div className="container">
                <div className="row">
                    <div className="col-md-4">
                        <h5 style={{paddingLeft : "38%" }}>About Us</h5>
                        <p>A rent-cars agency provides convenient and flexible transportation solutions for various needs</p>
                    </div>
                    <div className="col-md-4">
                        <h5 style={{paddingLeft : "38%" }} >Quick Links</h5>
                        <ul className="list-unstyled" style={{paddingLeft : "43%" }}>
                            <li><a href="#">Home</a></li>
                            <li><a href="#">About</a></li>
                            <li><a href="#">Vehicles</a></li>
                            <li><a href="#">Contact</a></li>
                        </ul>
                    </div>
                    <div className="col-md-4">
                        <h5 style={{paddingLeft : "38%" }}>Contact Us</h5>
                        <address>
                            <p>Socoma 1 N47, Marrakech</p>
                            <p>Email: abdelchpro@gmail.com</p>
                            <p>Phone: +123 456 7890</p>
                        </address>
                    </div>
                </div>
            </div>
        </footer>
    );
};
