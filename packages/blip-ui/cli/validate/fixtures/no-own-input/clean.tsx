import { TextField } from '@sebald/blip-ui';

export const Rename = ({ slot, ...rest }: { slot: string; type: string }) => (
  <form>
    <TextField name="name">Name</TextField>
    <input type="hidden" name="slot" value={slot} />
    <input type="file" />
    <input type="text" hidden />
    <input {...rest} />
    <input type={rest.type} />
    <input type="submit" value="Save" />
  </form>
);
