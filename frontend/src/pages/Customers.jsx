import { useEffect, useState } from "react";
import api from "../api/axios";

function Customers() {

    const [customers, setCustomers] = useState([]);


    const getCustomers = async () => {

        try {

            const response = await api.get("/customers");

            setCustomers(response.data.data);

        } catch (error) {

            console.log(error);

        }

    };


    useEffect(() => {

        getCustomers();

    }, []);



    return (

        <div>

            <h1>Customer Management</h1>


            <table border="1">

                <thead>

                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Company</th>
                    </tr>

                </thead>


                <tbody>

                    {
                        customers.map((customer) => (

                            <tr key={customer._id}>

                                <td>{customer.name}</td>

                                <td>{customer.email}</td>

                                <td>{customer.company}</td>

                            </tr>

                        ))
                    }

                </tbody>


            </table>


        </div>

    );

}


export default Customers;