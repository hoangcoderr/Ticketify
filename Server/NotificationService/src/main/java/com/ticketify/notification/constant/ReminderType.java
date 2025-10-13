package com.ticketify.notification.constant;

public enum ReminderType {
    TWENTY_FOUR_HOURS("24H"),
    ONE_HOUR("1H");

    private final String value;

    ReminderType(String value) {
        this.value = value;
    }

    public String getValue() {
        return value;
    }

    public static ReminderType fromValue(String value) {
        for (ReminderType type : ReminderType.values()) {
            if (type.value.equals(value)) {
                return type;
            }
        }
        throw new IllegalArgumentException("Invalid reminder type: " + value);
    }
}
