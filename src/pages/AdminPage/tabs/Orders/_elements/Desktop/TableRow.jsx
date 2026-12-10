import React, {useEffect, useRef, useState} from "react";
import StatusOptions from "../StatusOptions";
import TableCell from "./TableCell";
import EditIcon from "../../../../../../components/Icons/EditIcon";
import CrmStatus from "../CrmStatus";
import axios from "axios";
import {toast} from "react-toastify";
import MiniChevronIcon from "../../../../../../components/Icons/MiniChevronIcon";

const API_URL = process.env.REACT_APP_API_URL;

const getStatusClass = (status) => {
	switch (status) {
		case "Новий":
			return "bg-[#B4FFCF]";
		case "Відміна":
			return "bg-[#FFD5D5]";
		case "Зібрано":
			return "bg-[#FAFFD7]";
		case "Прийняте в роботу":
			return "bg-[#E7DDFF]";
		case "Відправлено":
			return "bg-[#CBEBFF]";
		case "Збирається":
			return "bg-[#FFE4D0]";
		default:
			return "bg-white";
	}
}

const TableRow = ({order, isSelected, onRowClick, onEditClick}) => {
	const [isStatusOpen, setIsStatusOpen] = useState(false);
	const [selectedStatus, setSelectedStatus] = useState(order.status);
	const [statusClass, setStatusClass] = useState(getStatusClass(order.status));

	const statusRef = useRef(null);
	const selectionClasses = isSelected
		? 'bg-[#FFE8F5]'
		: 'hover:bg-gray-100 cursor-pointer';

	useEffect(() => {
		function handleClickOutside(event) {
			if (statusRef.current && !statusRef.current.contains(event.target)) {
				setIsStatusOpen(false);
			}
		}

		document.addEventListener("mousedown", handleClickOutside);
		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, [statusRef]);

	useEffect(() => {
		const updateOrderStatus = async () => {
			try {
				await axios.patch(`${API_URL}/orders/${order._id}/status`, {status: selectedStatus});
				toast.success('Статус оновлено');
			} catch (e) {
				toast.error('Помилка оновлення статусу');
			}
		}
		if (isStatusOpen) {
			updateOrderStatus();
			setIsStatusOpen(false);
		}
		setStatusClass(getStatusClass(selectedStatus));
	}, [selectedStatus]);

	return (
		<div
			onClick={() => onRowClick(order.orderNumber)}
			className={`grid grid-cols-[165px_210px_182px_110px_130px_188px_150px_110px] ${selectionClasses}`}
		>
			<TableCell title={order.orderNumber}/>
			<TableCell title={`${order.firstName} ${order.lastName}`}/>
			<div ref={statusRef} className={`flex items-center h-[42px] relative ${statusClass}`} onClick={(e) => e.stopPropagation()}>
				<div className="flex justify-between items-center cursor-pointer h-full w-full px-[14px]" onClick={() => setIsStatusOpen(!isStatusOpen)}>
					<div className="text-[13px] leading-[9px]">{selectedStatus}</div>
					<MiniChevronIcon classes={`transition-all ${isStatusOpen ? 'rotate-180' : ''}`}/>
				</div>
				{isStatusOpen && (
					<StatusOptions selected={selectedStatus} setStatus={setSelectedStatus} withNoSelected={false}/>
				)}
			</div>
			<TableCell title={order.createdAt.substr(0, 10)}/>
			<TableCell title={order.amount.toFixed(2)}/>
			<TableCell title={order.paymentMethod}/>
			<div className="flex items-center pl-[14px] h-[42px]">
				<CrmStatus orderId={order._id} crm={order.crm}/>
			</div>
			<div className={`flex items-center justify-center h-[42px] ${selectionClasses}`}>
				<div className={`flex items-center justify-center h-[30px] w-[30px] rounded-full bg-gray-200 cursor-pointer`} onClick={onEditClick}>
					<EditIcon classes="h-2 w-2"/>
				</div>
			</div>
		</div>
	)
}
export default TableRow;