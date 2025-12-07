import { useState, useRef, useEffect } from "react";
import { Clock, ChevronUp, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface TimePickerProps {
    value: string;
    onChange: (value: string) => void;
    label?: string;
}

export function TimePicker({ value, onChange, label }: TimePickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [hours, setHours] = useState(() => {
        const [h] = value.split(":");
        return parseInt(h) || 9;
    });
    const [minutes, setMinutes] = useState(() => {
        const [, m] = value.split(":");
        return parseInt(m) || 0;
    });

    // Update parent when hours/minutes change
    useEffect(() => {
        const formatted = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
        onChange(formatted);
    }, [hours, minutes]);

    // Parse value when it changes externally
    useEffect(() => {
        const [h, m] = value.split(":");
        setHours(parseInt(h) || 9);
        setMinutes(parseInt(m) || 0);
    }, [value]);

    const incrementHours = () => setHours((h) => (h >= 23 ? 0 : h + 1));
    const decrementHours = () => setHours((h) => (h <= 0 ? 23 : h - 1));
    const incrementMinutes = () => setMinutes((m) => (m >= 55 ? 0 : m + 5));
    const decrementMinutes = () => setMinutes((m) => (m <= 0 ? 55 : m - 5));

    const formatDisplay = () => {
        const h = hours % 12 || 12;
        const ampm = hours >= 12 ? "PM" : "AM";
        return `${h}:${minutes.toString().padStart(2, "0")} ${ampm}`;
    };

    const quickTimes = [
        { label: "9:00 AM", hours: 9, minutes: 0 },
        { label: "10:00 AM", hours: 10, minutes: 0 },
        { label: "11:00 AM", hours: 11, minutes: 0 },
        { label: "12:00 PM", hours: 12, minutes: 0 },
        { label: "2:00 PM", hours: 14, minutes: 0 },
        { label: "3:00 PM", hours: 15, minutes: 0 },
        { label: "4:00 PM", hours: 16, minutes: 0 },
        { label: "5:00 PM", hours: 17, minutes: 0 },
    ];

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                >
                    <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
                    {formatDisplay()}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-0" align="start">
                {/* Time Spinner */}
                <div className="p-4 border-b">
                    <div className="flex items-center justify-center gap-2">
                        {/* Hours */}
                        <div className="flex flex-col items-center">
                            <button
                                type="button"
                                onClick={incrementHours}
                                className="p-1 hover:bg-muted rounded transition-colors"
                            >
                                <ChevronUp className="h-4 w-4" />
                            </button>
                            <input
                                type="text"
                                value={hours.toString().padStart(2, "0")}
                                onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    if (!isNaN(val) && val >= 0 && val <= 23) {
                                        setHours(val);
                                    }
                                }}
                                className="w-12 h-10 text-center text-lg font-semibold bg-muted rounded border-0 focus:ring-2 focus:ring-primary"
                            />
                            <button
                                type="button"
                                onClick={decrementHours}
                                className="p-1 hover:bg-muted rounded transition-colors"
                            >
                                <ChevronDown className="h-4 w-4" />
                            </button>
                        </div>

                        <span className="text-xl font-bold text-muted-foreground">:</span>

                        {/* Minutes */}
                        <div className="flex flex-col items-center">
                            <button
                                type="button"
                                onClick={incrementMinutes}
                                className="p-1 hover:bg-muted rounded transition-colors"
                            >
                                <ChevronUp className="h-4 w-4" />
                            </button>
                            <input
                                type="text"
                                value={minutes.toString().padStart(2, "0")}
                                onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    if (!isNaN(val) && val >= 0 && val <= 59) {
                                        setMinutes(val);
                                    }
                                }}
                                className="w-12 h-10 text-center text-lg font-semibold bg-muted rounded border-0 focus:ring-2 focus:ring-primary"
                            />
                            <button
                                type="button"
                                onClick={decrementMinutes}
                                className="p-1 hover:bg-muted rounded transition-colors"
                            >
                                <ChevronDown className="h-4 w-4" />
                            </button>
                        </div>

                        {/* AM/PM Toggle */}
                        <div className="flex flex-col gap-1 ml-2">
                            <button
                                type="button"
                                onClick={() => setHours((h) => (h >= 12 ? h - 12 : h))}
                                className={cn(
                                    "px-2 py-1 text-xs font-medium rounded transition-colors",
                                    hours < 12 ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80"
                                )}
                            >
                                AM
                            </button>
                            <button
                                type="button"
                                onClick={() => setHours((h) => (h < 12 ? h + 12 : h))}
                                className={cn(
                                    "px-2 py-1 text-xs font-medium rounded transition-colors",
                                    hours >= 12 ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80"
                                )}
                            >
                                PM
                            </button>
                        </div>
                    </div>
                </div>

                {/* Quick Select */}
                <div className="p-2">
                    <p className="text-xs text-muted-foreground mb-2 px-1">Quick select</p>
                    <div className="grid grid-cols-4 gap-1">
                        {quickTimes.map((time) => (
                            <button
                                key={time.label}
                                type="button"
                                onClick={() => {
                                    setHours(time.hours);
                                    setMinutes(time.minutes);
                                    setIsOpen(false);
                                }}
                                className={cn(
                                    "px-2 py-1.5 text-xs rounded hover:bg-muted transition-colors",
                                    hours === time.hours && minutes === time.minutes && "bg-primary text-primary-foreground"
                                )}
                            >
                                {time.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Done Button */}
                <div className="p-2 border-t">
                    <Button
                        size="sm"
                        className="w-full"
                        onClick={() => setIsOpen(false)}
                    >
                        Done
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
}
