import React, { useState } from 'react';
import './nosvoitures.css';
import { OurCars } from './data';

const Nosvoitures = () => {
    const [NameCar, setNameCar] = useState("");
    const marque = ["Renault", "Volkswagen", "Peugeot", "Hyundai", "Dacia"];
    const [BrandCar, setBrandCar] = useState("");
    const [brandFilter, setBrandFilter] = useState([]);
    return (
        <div>
            <section className="gauto-offers-area section_70">
                <div className="container">
                    <div className="row">
                        <div className="col-md-12">
                            <div className="site-heading">
                                <h4>NOS VOITURES </h4>
                                <div>
                                    <label > Marque : </label>
                                    <select onChange={(e) => setBrandCar(e.target.value)} className='form-select p-2 border border-dark'>
                                        <option  className='selection'>Rechercer par marque...</option>
                                        {marque.map((m, i) => (
                                            <option key={i} value={m}>{m}</option>
                                        ))}
                                    </select>
                                    <label> Nom : </label>
                                    <input type="text" placeholder="Recherche par nom..." onChange={(e) => setNameCar(e.target.value)} style={{	padding :"-10px -20px"  }} className='border border-dark'/>
                                    <button className="btn btn-lg btn-outline-dark"> filtrer</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="row">
                        {OurCars.map((car, index) => (
                            <div key={index} className="col-lg-4">
                                <div className="single-offers">
                                    <div className="offer-image" style={{ height: '200px' }}>
                                        <a href="#">
                                            <img src={car.image} alt="offer 1" />
                                        </a>
                                    </div>
                                    <div className="offer-text">
                                        <a href="">
                                            <h5 className='name-card'>{car.name}</h5>
                                        </a>
                                        <h4>prix: {car.prix} Euro<span>/ Jour</span></h4>
                                        <ul>
                                            <li><i className="fa fa-car"></i>{car.brand}</li>
                                            <li><i className="fa fa-tachometer"></i>{car.engine}</li>
                                            <li><i className="fa fa-cog" aria-hidden="true"></i> {car.gear}</li>
                                            <li><i className="fa fa-road" aria-hidden="true"></i>{car.road}</li>
                                        </ul>
                                        <div className="offer-action">
                                            <a href="" className="offer-btn-1">Reserver</a>
                                            <a href="" className="offer-btn-2">Details</a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Nosvoitures;
