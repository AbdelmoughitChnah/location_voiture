import React from 'react';
import cardsHomePage from '../data';
import engine from '../img/car.png';
import seats from '../img/seat.png';
import '../home/card.css';

export const Cards = () => {
    return (
        <div className="container">
            <h1>Best Deals</h1>
            <div className="row row-cols-1 row-cols-md-3 g-4">
                {cardsHomePage.map((elem, index) => (
                    <div key={index} className="col mb-3 col-lg-4 col-md-6">
                        <div className="card h-100">
                            <img
                                src={elem.img}
                                className="card-img-top"
                                alt={elem.name}
                            />
                            <div className="card-body">
                                <h5 className="card-title">{elem.name}</h5>
                                <div className="icons-container">
                                    <div className="eee">
                                        <img
                                            src={engine}
                                            alt=""
                                            width="35px"
                                            style={{ marginBottom: '10px' }}
                                        />
                                        <h6>: {elem.engine}</h6>
                                    </div>
                                    <div className="eee">
                                        <img
                                            src={seats}
                                            alt=""
                                            width="35px"
                                            style={{ marginBottom: '25px' }}
                                        />
                                        <h6>: {elem.seats}</h6>
                                    </div>
                                </div>
                                <p className="card-text">{elem.desc}</p>
                                <a href="#" className="link"> {/* Fixed class to className */}
                                    <span className="mask">
                                        <div className="link-container">
                                            <span className="link-title1 title">Show more details</span>
                                            <span className="link-title2 title">Show more details</span>
                                        </div>
                                    </span>
                                    <div className="link-icon">
                                        <svg className="icon" width="24" height="24" xmlns="http://www.w3.org/2000/svg" fillRule="evenodd" clipRule="evenodd">
                                            <path d="M21.883 12l-7.527 6.235.644.765 9-7.521-9-7.479-.645.764 7.529 6.236h-21.884v1h21.883z" />
                                        </svg>
                                        <svg className="icon" width="24" height="24" xmlns="http://www.w3.org/2000/svg" fillRule="evenodd" clipRule="evenodd">
                                            <path d="M21.883 12l-7.527 6.235.644.765 9-7.521-9-7.479-.645.764 7.529 6.236h-21.884v1h21.883z" />
                                        </svg>
                                    </div>
                                </a>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
