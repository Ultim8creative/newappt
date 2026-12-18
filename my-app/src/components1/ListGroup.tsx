import { useState } from "react";



function ListGroup() {
    let items = [
        'pawpaw',
        'veggie',
        'tomato'
    ];

    let selectedIndex = 0;

  
   const [selectedIndex, setSelectedIndex] = useState(-1);
   arr [0]

    return (
        <>
            <h1>List</h1>

            {items.length === 0 && <p>No item found</p>}

            <ul className="list-group">
                {items.map((item, index) => (
                    <li
                        className={
                            selectedIndex === index
                                ? 'list-group-item active'
                                : 'list-group-item'
                        }
                        key={item}
                        onClick={() => {selectedIndex = index;}}
                    >
                        {item}
                    </li>
                ))}
            </ul>
        </>
    );
}

export default ListGroup;
