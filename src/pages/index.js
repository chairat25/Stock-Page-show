import { useState, useEffect } from 'react'
import Swal from 'sweetalert2'
import axios from 'axios'
import config from '../config';
import MyModal from '../components/MyModal';
import dayjs from 'dayjs';

function Index() {
    // trip อ่านค่าใช้ get เปลี่ยนค่าใช้ set
    const [products, setProducts] = useState([]);
    const [carts, setCarts] = useState([]);  //item in carts id value id เเละ จำนวน
    const [recordInCarts, setRecordInCarts] = useState(0);
    const [firstRender, setFirstRender] = useState(false);
    const [sumQty, setSumQty] = useState(0);
    const [sumPrice, setSumPrice] = useState(0);
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerAddress, setCustomeAdress] = useState('');
    const [payDate, setPayDate] = useState(dayjs(new Date()).format('YYYY-MM-DD'));    // new date คือค่าปัจจุบันวันปัจจบัน     //*ถ้าค่าที่จะส่งไปเก็บมีเยอะเกิน จะต้องเก็บเป็น object like this {}*/
    const [payTime, setPayTime] = useState('');

    useEffect(() => {
        fetchData(); // สิ่งที่อยู่ใน carts จำนวน ให้มันมาอยู่ใน recordInCarts const [carts, setCarts] = useState([]); จากอันนี้อะ 
        FetchDataFromLocal();
    }, []);


    // const addTocart = (item) => {           // ... เเปลว่าโดยให้ค่าเดิมเก็บไว้ จำค่าเดิม   () เป็นค่าที่ใส่เข้าไป
    //     let arr = carts;
    //     arr.push(item);

    //     setCarts(arr);
    //     setRecordInCarts(carts.length);

    //     localStorage.setItem('carts', JSON.stringify(carts)); // เเปลง arr ที่อยู่ใน cart(ด้านหลัง) ให้เป็น json string
    // }


    // const FetchDataFromLocal = () => {
    //     const itemInCarts = JSON.parse(localStorage.getItem('carts'));
    //     console.log(itemInCarts)
    //     setCarts(itemInCarts);
    //     setRecordInCarts(itemInCarts !== null ? itemInCarts.length : 0);
    // }



    const fetchData = async () => {
        try {
            const res = await axios.get(config.apiPath + '/product/list');

            if (res.data.results !== undefined) {                           // res data ตามค่าที่ได้จาก หลังบ้าน response กลับมา
                setProducts(res.data.results)
            }
        } catch (e) {
            Swal.fire({
                title: 'error',
                text: e.message,
                icon: 'error'
            })
        }
    }

    function showImage(item) {
        if (item.img !== undefined) {                                 //ก็คือมันมีอะ
            let imgPath = config.apiPath + '/uploads/' + item.img;

            if (item.img === "") imgPath = "default_image.jpg"

            return <img className='card-img-top' height='200px' src={imgPath} alt='' />
        }
        return <></>;
    }

    const addTocart = (item) => {
        let arr = carts;
        arr.push(item);

        setCarts(arr);
        setRecordInCarts(arr.length);

        localStorage.setItem('carts', JSON.stringify(carts));

        FetchDataFromLocal();
    }

    const FetchDataFromLocal = () => {
        const itemInCarts = JSON.parse(localStorage.getItem('carts'));
        if (itemInCarts !== null) {
            setCarts(itemInCarts);
            setRecordInCarts(itemInCarts !== null ? itemInCarts.length : 0);
            computePriceAndQty(itemInCarts);
        }      // โยนเข้ามา จาก localstrorage
    }

    const computePriceAndQty = (itemInCarts) => {


        let sumQty = 0;
        let sumPrice = 0;

        for (let i = 0; i < itemInCarts.length; i++) {
            const item = itemInCarts[i];

            sumQty++;
            sumPrice += parseInt(item.price);
        }
        setSumPrice(sumPrice);
        setSumQty(sumQty)
    }

    const handleRemove = async (item) => {
        try {
            const button = await Swal.fire({
                title: 'ลบสินค้า',
                text: 'คุณต้องการลบสินค้าออกจากตะกร้าหรือไม่',
                icon: 'question',
                showCancelButton: true,
                showConFirmButton: true
            })
            if (button.isConfirmed) {                              // ถ้าเขากดปุ่ม คอนเฟริม
                let arr = carts;                                    // arr = carts ไปเอา ขาด มาเก็บไว้ใน arr

                for (let i = 0; i < arr.length; i++) {
                    const itemInCarts = arr[i];                  // เเต่ละรอบเก็บค่าไว้ใน itemInCarts


                    if (item.id === itemInCarts.id) {               // ถ้าไอดี id มันตรงกับ item ในตะกร้า ให้ลบมันไป
                        arr.splice(i, 1);                            // ระบุตำเเหน่งที่ต้องการลบ คือ arr ตัวที่ i ตำเเหน่งที่ 1
                    }
                }

                setCarts(arr)                                   //ลบเรียบร้อยเเล้ว ให้ set itemIncart เป็น จำนวนใหม่
                setRecordInCarts(arr.length)                    // set จำนวน inCart

                localStorage.setItem('carts', JSON.stringify(arr))   // เพื่อปรับ arr เป็น json ให้ไปเก็บได้ (localstorage จะเก็บค่าที่เป็น string เท่านั้น)
                computePriceAndQty(arr);          // เมื่อ ลบ เเล้ว ให้ใช้ function นี้ เพื่อไปคิดค่ารวมใหม่
                // เจ้าตัวนี้มันจะ วนลูปค่าผลรวม ของทั้งสองออกมา function ลบ จะลบค่าออกไปบางส่วน จึงต้องทำให้คำคำนวนลูปใหม่เพื่อให้เกิดผลรวมอีกครั้ง
            }
        } catch (e) {
            Swal.fire({
                title: 'error',
                text: e.message,
                icon: 'error'
            })
        }
    }

    const handleSave = async () => {                                    // ยืนยันการซื้อ
        try {
            const payload = {
                customerName: customerName,
                customerPhone: customerPhone,
                customerAddress: customerAddress,
                payDate: payDate,
                payTime: payTime,
                carts: carts

            }

            const res = await axios.post(config.apiPath + '/api/sale/save', payload);


            if (res.data.message === 'success') {
                // เคลียร์ของที่อยู่ในตะกร้า
                setRecordInCarts(0);                            // จำนวน recordใน carts 0 ก็คือที่จ่ายไปเเล้วหมดเเล้วไม่มี
                setCarts([]);                                   // เคลียร์ตัวเเปรในตะกร้าให้เป็นค่าว่าง
                // เเล้วก็โชว์บันทึกข้อมูลให้ userรู้ว่าเราได้บันทึกข้อมูลเรียบร้อยเเล้ว


            }
            Swal.fire({
                title: 'บันทึกข้อมูล',
                text: 'ระบบได้บันทึกข้อมูลของคุณเเล้ว',
                icon: 'success',
                timer: 3000
            })

            // document.getElementById('modalCart_btnClose').click();
            setCustomerName('');
            setCustomerPhone('');
            setCustomeAdress('');
            setPayDate(new Date());
            localStorage.removeItem('carts')




        } catch (e) {
            Swal.fire({
                title: 'error',
                text: e.message,
                icon: 'error'
            })
        }
    }


    return <>
        <div className='container-fluid mt-3'>
            <div className='float-start'>
                <div className='h3'>สินค้าของร้าน</div>
            </div>
            <div className='float-end'>
                ตะกร้าของฉัน
                <button
                    data-bs-toggle='modal'
                    data-bs-target='#modalCart'
                    className='btn btn-outline-success ms-2 me-2>'  >
                    <i
                        className='fa fa-shopping-cart me-2'></i>{carts.length}
                </button>
            </div>
            <div className='clearfix'></div>

            <div className='row'>
                {products.length > 0 ? products.map(item =>
                    <div className='col-3 p-5' key={item.id} >
                        <div className='card'>
                            {showImage(item)}
                            <div className='card-body'>
                                <div>{item.name}</div>
                                <div>{item.price.toLocaleString('TH-th')}</div>                               {/**oLocaleString('TH-th') การจัด number format */}
                                <div className='text-center'>
                                    <button className='btn btn-primary' onClick={(e) => addTocart(item)}>
                                        <i className='fa fa-shopping-cart me-2'></i>
                                        Add to cart
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : <></>}
            </div>

        </div>
        <MyModal id='modalCart' title='ตะกร้าสินค้าของฉัน' >
            <table className='table table-bordered table-stripped'>
                <thead>
                    <tr>
                        <th>name</th>
                        <th className='text-end'>price</th>
                        <th className='text-end'>qty</th>
                        <th width='60px'></th>
                    </tr>
                </thead>
                <tbody>
                    {carts.length > 0 ? carts.map(item =>
                        <tr key={item.id}>
                            <td>{item.name}</td>
                            <td className='text-end'>{item.price.toLocaleString('th-Th')}</td>
                            <td className='text-end'>1</td>
                            <td className='text-center'>
                                <button className='btn btn-danger' onClick={e => handleRemove(item)}>       {/**สั่งให้ไปลบ item ก็คือชิ้นที่เพิ่มมานั่นเเหละ */}
                                    <i className='fa fa-times'></i>
                                </button>
                            </td>
                        </tr>
                    ) : <></>}
                </tbody>
            </table>
            <div className='text-center'>
                จำนวน {sumQty} เป็นเงิน {sumPrice}
            </div>

            <div className='mt-3'>
                <div className='alert alert-info'>
                    <div className=''>โปรดชำระทางบัญชีนี้</div>
                    <div className=''>นาย ชร ศก</div>
                    <div className=''>007-008-0999</div>
                </div>
                <div className='mt-3'>
                    <div className='mb-2 mt-2' >ชื่อผู้ซื้อ</div>
                    <input className='form-control' onChange={(e) => setCustomerName(e.target.value)} />
                </div>

                <div>
                    <div className='mb-2 mt-2'>เบอร์ติดต่อ</div>
                    <input className='form-control' onChange={(e) => setCustomerPhone(e.target.value)} />
                </div>

                <div>
                    <div className='mb-2 mt-2' >ที่อยู่จัดส่ง</div>
                    <input className='form-control' onChange={(e) => setCustomeAdress(e.target.value)} />
                </div>
                <div>
                    <div className='mb-2 mt-2'>วันที่โอน</div>
                    <input className='form-control' type='date' value={payDate} onChange={e => setPayDate(e.target.value)} />
                </div>
                <div>
                    <div className='mb-2 mt-2'>เวลาที่โอนเงิน</div>
                    <input className='form-control ' onChange={(e) => setPayTime(e.target.value)} />
                </div>
                <button className='btn btn-primary mt-3' onClick={handleSave}>
                    <i className='fa fa-check mr-2 me-2'></i>ยืนยันการซื้อ
                </button>
            </div>


        </MyModal >

    </>
}

export default Index;