create table event_service.organizers
(
    id                    varchar(255) not null
        primary key,
    bank_account_holder   varchar(255) null,
    bank_account_number   varchar(50)  null,
    bank_branch           varchar(255) null,
    bank_name             varchar(255) null,
    contact_email         varchar(255) not null,
    contact_phone         varchar(20)  null,
    created_at            datetime(6)  not null,
    organizer_description text         null,
    organizer_name        varchar(255) not null,
    updated_at            datetime(6)  null,
    user_id               varchar(255) not null
)
    row_format = DYNAMIC;

create index idx_user_id
    on event_service.organizers (user_id);

