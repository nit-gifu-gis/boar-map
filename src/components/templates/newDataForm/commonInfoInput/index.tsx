import { useRouter } from 'next/router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import React from 'react';

import FooterAdjustment from '@/components/atomos/footerAdjustment';
import { ImagewithLocation } from '@/components/atomos/imageInput/interface';
import RoundButton from '@/components/atomos/roundButton';
import FeatureEditor from '@/components/organisms/featureEditor';
import { FeatureEditorHandler } from '@/components/organisms/featureEditor/interface';
import Footer from '@/components/organisms/footer';
import Header from '@/components/organisms/header';
import { InputFormData, useFormDataParser } from '@/utils/form-data';
import { to_header_color, to_header_title } from '@/utils/header';
import { prepareReturnToList } from '@/utils/listReturn';
import { alert } from '@/utils/modal';

import { InputFormTemplateCommonProps } from '../interfaces';

const CommonInfoInputTemplate: React.FC<InputFormTemplateCommonProps> = ({ isEditing }) => {
  const router = useRouter();
  const paramParser = useFormDataParser();
  const [preparedData, setPreparedData] = useState<typeof paramParser.currentData | null>(null);

  const editorRef = React.useRef<FeatureEditorHandler | null>(null);
  const [imageArray, setImageArray] = useState<ImagewithLocation[] | null>(null);
  const [serverImages, setServerImages] = useState<string[] | null>(null);

  const type = paramParser.currentData.dataType;
  const t = useMemo(() => {
    const tt = paramParser.currentData.editData?.type_srv;
    if (tt == null) {
      return paramParser.currentData.dataType;
    } else if (tt === 'boar-1') {
      return 'boar-old';
    } else if (tt === 'boar-2') {
      return 'boar';
    }

    return tt;
  }, [paramParser.currentData]);

  const location = useMemo(() => {
    return {
      isDefault: false,
      lat: paramParser.currentData.inputData?.gisData?.geometry?.coordinates[1] ?? 0,
      lng: paramParser.currentData.inputData?.gisData?.geometry?.coordinates[0] ?? 0,
      zoom: 17,
    };
  }, [paramParser.currentData]);

  const [isValidating, setIsValidating] = useState(false);

  useEffect(() => {
    if (paramParser.isLoading) return;
    if (!paramParser.currentData.dataType) {
      alert('情報の取得に失敗しました。');
      router.push('/map');
      return;
    }

    setImageArray(
      (paramParser.currentData.inputData.teethImageUrls ?? [])
        .concat(paramParser.currentData.inputData.otherImageUrls ?? [])
        .concat(paramParser.currentData.inputData.captureImageUrls ?? [])
        .concat(paramParser.currentData.inputData.captureWithLineImageUrls ?? [])
        .concat(paramParser.currentData.inputData.disposeImageUrls ?? [])
        .concat(paramParser.currentData.inputData.burialImageUrls ?? []),
    );
    setServerImages(() => {
      const featureProps = paramParser.currentData.inputData?.gisData?.properties as Record<
        string,
        string
      >;
      if (!featureProps) return [];

      const arr = (featureProps['歯列写真ID'] || '')
        .split(',')
        .concat((featureProps['写真ID'] || '').split(','))
        .concat((featureProps['画像ID'] || '').split(','))
        .filter((e) => e);
      return arr;
    });
    setPreparedData(paramParser.currentData);
  }, [paramParser.isLoading, paramParser.currentData]);

  const onClickPrev = useCallback(() => {
    if (isEditing) {
      if (paramParser.currentData.isImageSkipped) {
        if (paramParser.currentData.isLocationSkipped) {
          if (prepareReturnToList()) {
            router.push('/list');
            return;
          }
          router.push(
            {
              pathname: '/detail',
              query: {
                type: paramParser.currentData.editData?.type,
                type_srv: paramParser.currentData.editData?.type_srv,
                id: paramParser.currentData.editData?.id,
                version: paramParser.currentData.editData?.version,
              },
            },
            '/detail',
          );
        } else {
          router.push('/edit/location');
        }
      } else {
        router.push('/edit/image');
      }
    } else {
      router.push('/add/location');
    }
  }, []);

  const onClickNext = async () => {
    if (editorRef.current == null) {
      // 本来は起きないはず
      alert('内部エラーが発生しました。');
      return;
    }
    setIsValidating(true);

    if (!(await editorRef.current?.validateData())) {
      alert('入力内容にエラーがあります。ご確認ください。');
      setIsValidating(false);
      return;
    }

    const featureInfo = await editorRef.current?.fetchData();
    if (featureInfo == null) {
      alert('情報の取得に失敗しました。');
      setIsValidating(false);
      return;
    }
    setIsValidating(false);

    const newData = JSON.parse(JSON.stringify(paramParser.currentData)) as InputFormData;
    newData.inputData.gisData = featureInfo;
    paramParser.updateData(newData);
    if (isEditing) {
      router.push('/edit/confirm');
    } else {
      router.push('/add/confirm');
    }
  };

  if (paramParser.isLoading || preparedData !== paramParser.currentData) return <></>;

  return (
    <div>
      <Header color={to_header_color(type == null ? '' : type)}>
        {to_header_title(type == null ? '' : type)}
        {isEditing ? '編集' : '登録'}
      </Header>
      <FeatureEditor
        type={t}
        location={location}
        featureInfo={paramParser.currentData.inputData.gisData}
        ref={editorRef}
        objectURLs={imageArray == null ? undefined : imageArray}
        imageIds={serverImages == null ? undefined : serverImages}
      />
      <FooterAdjustment />
      <div className='fixed bottom-0 w-full'>
        <Footer>
          <RoundButton color='accent' onClick={onClickPrev.bind(this)}>
            &lt; 戻る
          </RoundButton>
          <RoundButton color='primary' onClick={onClickNext} disabled={isValidating}>
            {isValidating ? '読み込み中...' : '進む >'}
          </RoundButton>
        </Footer>
      </div>
    </div>
  );
};

export default CommonInfoInputTemplate;
