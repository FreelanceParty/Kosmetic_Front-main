import React, {useEffect, useState} from "react";
import axios from "axios";
import {toast} from "react-toastify";

const API_URL = process.env.REACT_APP_API_URL;

const STATUSES = {
	sent:    {label: "В CRM", classes: "bg-[#B4FFCF]"},
	pending: {label: "Очікує", classes: "bg-[#FAFFD7]"},
	error:   {label: "Помилка", classes: "bg-[#FFD5D5]"},
};

const CrmStatus = ({orderId, crm}) => {
	const [current, setCurrent] = useState(crm);
	const [isSending, setIsSending] = useState(false);

	useEffect(() => {
		setCurrent(crm);
	}, [crm]);

	const handleResend = async (e) => {
		e.stopPropagation();
		setIsSending(true);
		try {
			const {data} = await axios.post(`${API_URL}/orders/${orderId}/crm`);
			setCurrent(data);
			if (data.status === "sent") {
				toast.success("Замовлення надіслано в CRM");
			} else {
				toast.error(data.error || "Не вдалося надіслати в CRM");
			}
		} catch (error) {
			toast.error(error.response?.data?.message || "Не вдалося надіслати в CRM");
		} finally {
			setIsSending(false);
		}
	};

	const status = STATUSES[current?.status];

	if (!status) {
		return <span className="text-[13px] text-gray-400">—</span>;
	}

	return (
		<div className="flex items-center gap-2">
			<span className={`px-2 py-1 rounded text-[12px] leading-none whitespace-nowrap ${status.classes}`} title={current.error || undefined}>
				{status.label}
			</span>
			{current.status !== "sent" && (
				<button
					type="button"
					className="flex items-center justify-center h-[26px] w-[26px] rounded-full bg-gray-200 hover:bg-gray-300 disabled:opacity-50 text-[14px] leading-none"
					title="Надіслати ще раз"
					aria-label="Надіслати ще раз"
					disabled={isSending}
					onClick={handleResend}
				>
					↻
				</button>
			)}
		</div>
	);
};

export default CrmStatus;
