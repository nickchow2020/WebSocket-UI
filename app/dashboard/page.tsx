"use client";

import { useState, useEffect, useRef } from "react";

interface MetricItem {
    name: string;
    value: number;
    maxValue: number;
    unit: string;
}

interface TableRow {
    id: number;
    name: string;
    status: string;
    value: number;
    lastUpdated: string;
}

interface DashboardData {
    timestamp: string;
    metrics: MetricItem[];
    tableData: TableRow[];
}

export default function Dashboard() {
    const [dashboardData, setDashboardData] = useState<DashboardData | null>(
        null
    );
    const [connectionStatus, setConnectionStatus] = useState<
        "disconnected" | "connecting" | "connected" | "error"
    >("disconnected");
    const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
    const wsRef = useRef<WebSocket | null>(null);

    const connect = () => {
        try {
            setConnectionStatus("connecting");
            const ws = new WebSocket("ws://localhost:5015/ws");

            ws.onopen = () => {
                setConnectionStatus("connected");
                console.log("✅ Connected to WebSocket server");

                // Request to start streaming dashboard data
                ws.send("start_stream");
            };

            ws.onmessage = (event) => {
                try {
                    const data: DashboardData = JSON.parse(event.data);
                    setDashboardData(data);
                    setLastUpdate(new Date());
                    console.log("📊 Dashboard data received:", data);
                } catch (error) {
                    console.error("Error parsing dashboard data:", error);
                }
            };

            ws.onerror = (error) => {
                setConnectionStatus("error");
                console.error("❌ WebSocket error:", error);
            };

            ws.onclose = (event) => {
                setConnectionStatus("disconnected");
                console.log(
                    `🔌 Disconnected: ${event.code} - ${
                        event.reason || "Connection closed"
                    }`
                );
            };

            wsRef.current = ws;
        } catch (error) {
            setConnectionStatus("error");
            console.error("❌ Connection failed:", error);
        }
    };

    const disconnect = () => {
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
        }
    };

    useEffect(() => {
        return () => {
            if (wsRef.current) {
                wsRef.current.close();
            }
        };
    }, []);

    const getStatusColor = () => {
        switch (connectionStatus) {
            case "connected":
                return "bg-green-500";
            case "connecting":
                return "bg-yellow-500";
            case "error":
                return "bg-red-500";
            default:
                return "bg-gray-500";
        }
    };

    const getStatusBadgeColor = (status: string) => {
        switch (status.toLowerCase()) {
            case "active":
                return "bg-green-100 text-green-800";
            case "pending":
                return "bg-yellow-100 text-yellow-800";
            case "completed":
                return "bg-blue-100 text-blue-800";
            case "error":
                return "bg-red-100 text-red-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    const getProgressColor = (percentage: number) => {
        if (percentage >= 80) return "bg-red-500";
        if (percentage >= 60) return "bg-yellow-500";
        return "bg-green-500";
    };

    return (
        <div className="min-h-screen p-8 bg-gray-50">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            Real-time Dashboard
                        </h1>
                        {lastUpdate && (
                            <p className="text-sm text-gray-500 mt-1">
                                Last updated: {lastUpdate.toLocaleTimeString()}
                            </p>
                        )}
                    </div>

                    {/* Connection Controls */}
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <div
                                className={`w-3 h-3 rounded-full ${getStatusColor()}`}
                            ></div>
                            <span className="text-sm font-medium capitalize">
                                {connectionStatus}
                            </span>
                        </div>
                        <button
                            onClick={connect}
                            disabled={
                                connectionStatus === "connected" ||
                                connectionStatus === "connecting"
                            }
                            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed
  transition-colors"
                        >
                            Connect
                        </button>
                        <button
                            onClick={disconnect}
                            disabled={connectionStatus === "disconnected"}
                            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed
  transition-colors"
                        >
                            Disconnect
                        </button>
                    </div>
                </div>

                {/* Metrics Cards with Progress Bars */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {dashboardData?.metrics.map((metric, idx) => {
                        const percentage =
                            (metric.value / metric.maxValue) * 100;
                        return (
                            <div
                                key={idx}
                                className="bg-white rounded-lg shadow p-6"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-lg font-semibold text-gray-700">
                                        {metric.name}
                                    </h3>
                                    <span className="text-2xl font-bold text-gray-900">
                                        {metric.value.toFixed(0)}
                                        <span className="text-sm text-gray-500 ml-1">
                                            {metric.unit}
                                        </span>
                                    </span>
                                </div>

                                {/* Progress Bar */}
                                <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                                    <div
                                        className={`h-full ${getProgressColor(
                                            percentage
                                        )} transition-all duration-500 ease-out flex items-center justify-end
   pr-2`}
                                        style={{ width: `${percentage}%` }}
                                    >
                                        <span className="text-xs font-semibold text-white">
                                            {percentage.toFixed(0)}%
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-2 text-xs text-gray-500 text-right">
                                    Max: {metric.maxValue} {metric.unit}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Data Table */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className="text-xl font-bold text-gray-900">
                            Task Status Table
                        </h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        ID
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Name
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Value
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Last Updated
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {dashboardData?.tableData.map((row) => (
                                    <tr
                                        key={row.id}
                                        className="hover:bg-gray-50 transition-colors"
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {row.id}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {row.name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span
                                                className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full
  ${getStatusBadgeColor(row.status)}`}
                                            >
                                                {row.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            ${row.value.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(
                                                row.lastUpdated
                                            ).toLocaleTimeString()}
                                        </td>
                                    </tr>
                                ))}

                                {(!dashboardData ||
                                    dashboardData.tableData.length === 0) && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-6 py-8 text-center text-gray-500"
                                        >
                                            {connectionStatus === "connected"
                                                ? "Waiting for data..."
                                                : "Connect to start receiving data"}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
