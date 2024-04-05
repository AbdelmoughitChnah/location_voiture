import React from 'react'
import car_img from  '../img/fxgdf.jpg'
import "./rent _car_section.css"
export const Startcars = () => {
    return (
        <section class="default-car-rental">
            <div class="container"></div>
            <div>
                <img src={car_img} alt="Logo" />
                <h1>Car Rentals from 200 DH</h1>
                <p>
                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Excepturi suscipit nemo hic, animi nesciunt
                    sapiente quis natus dolore exercitationem dolorem. Esse, dolorum sunt! Minima consectetur
                    praesentium
                    quam doloribus labore est.
                </p>
                <button class="rent-car-btn"> Learn more</button>

            </div>
        </section>
    )
}
